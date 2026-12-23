import type { RetrievedChunk } from "./rag";
import { splitSentences, tokenize } from "./rag";

export type ChatTurn = { role: "user" | "assistant" | "human"; content: string };

export type GroundedAnswer = {
  content: string;
  citations: { index: number; sourceName: string; sourceUrl: string | null; excerpt: string }[];
  suggestions: string[];
  usedFallback: boolean;
  model: string;
};

function languageInstruction(locale?: string | null, autoTranslate?: boolean) {
  if (!autoTranslate || !locale) return "Reply in the language of the user's latest message.";
  return `Reply in the user's language (${locale}). If unsure, reply in the language of the latest message.`;
}

export async function generateAnswer(opts: {
  agentName: string;
  systemPrompt: string;
  personality: string;
  temperature: number;
  model: string;
  query: string;
  history: ChatTurn[];
  chunks: RetrievedChunk[];
  locale?: string | null;
  autoTranslate?: boolean;
  fallbackMessage?: string | null;
}): Promise<GroundedAnswer> {
  const citations = opts.chunks.map((c, i) => ({
    index: i + 1,
    sourceName: c.sourceName,
    sourceUrl: c.sourceUrl,
    excerpt: c.content.slice(0, 220),
  }));

  const openai = process.env.OPENAI_API_KEY;
  const anthropic = process.env.ANTHROPIC_API_KEY;
  const wantsAnthropic = opts.model.startsWith("claude");

  try {
    if (wantsAnthropic && anthropic) {
      const content = await callAnthropic(opts, anthropic);
      return {
        content,
        citations,
        suggestions: suggestFollowUps(opts.query, opts.chunks),
        usedFallback: false,
        model: opts.model,
      };
    }
    if (openai) {
      const content = await callOpenAI(opts, openai);
      return {
        content,
        citations,
        suggestions: suggestFollowUps(opts.query, opts.chunks),
        usedFallback: false,
        model: opts.model,
      };
    }
    if (anthropic) {
      const content = await callAnthropic(opts, anthropic);
      return {
        content,
        citations,
        suggestions: suggestFollowUps(opts.query, opts.chunks),
        usedFallback: false,
        model: opts.model,
      };
    }
  } catch {
    // Fall through to grounded synthesis so the product still answers.
  }

  return synthesizeFallback(opts, citations);
}

async function callOpenAI(
  opts: Parameters<typeof generateAnswer>[0],
  apiKey: string,
) {
  const modelMap: Record<string, string> = {
    "gpt-5.4": "gpt-4.1",
    "gpt-5.4-mini": "gpt-4.1-mini",
    gemini: "gpt-4.1-mini",
    deepseek: "gpt-4.1-mini",
    "claude-sonnet": "gpt-4.1-mini",
    "claude-opus": "gpt-4.1",
  };
  const context = formatContext(opts.chunks);
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: modelMap[opts.model] || "gpt-4.1-mini",
      temperature: opts.temperature,
      messages: [
        {
          role: "system",
          content: `${opts.systemPrompt}\nPersonality: ${opts.personality}.\n${languageInstruction(opts.locale, opts.autoTranslate)}\nAnswer only from the knowledge context. Cite sources as [1], [2]. If the context is insufficient, say so.\n\nKnowledge:\n${context}`,
        },
        ...opts.history.slice(-8).map((m) => ({
          role: m.role === "human" ? "assistant" : m.role,
          content: m.content,
        })),
        { role: "user", content: opts.query },
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI error ${res.status}`);
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const content = json.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("Empty OpenAI response");
  return content;
}

async function callAnthropic(
  opts: Parameters<typeof generateAnswer>[0],
  apiKey: string,
) {
  const modelMap: Record<string, string> = {
    "claude-opus": "claude-opus-4-20250514",
    "claude-sonnet": "claude-sonnet-4-20250514",
  };
  const context = formatContext(opts.chunks);
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: modelMap[opts.model] || "claude-sonnet-4-20250514",
      temperature: opts.temperature,
      max_tokens: 800,
      system: `${opts.systemPrompt}\nPersonality: ${opts.personality}.\n${languageInstruction(opts.locale, opts.autoTranslate)}\nAnswer only from the knowledge context. Cite sources as [1], [2].\n\nKnowledge:\n${context}`,
      messages: [
        ...opts.history.slice(-8).map((m) => ({
          role: m.role === "user" ? "user" : "assistant",
          content: m.content,
        })),
        { role: "user", content: opts.query },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic error ${res.status}`);
  const json = (await res.json()) as { content?: { text?: string }[] };
  const content = json.content?.map((c) => c.text || "").join("").trim();
  if (!content) throw new Error("Empty Anthropic response");
  return content;
}

function formatContext(chunks: RetrievedChunk[]) {
  if (!chunks.length) return "(no matching knowledge)";
  return chunks
    .map((c, i) => `[${i + 1}] ${c.sourceName}\n${c.content}`)
    .join("\n\n");
}

export function synthesizeFallback(
  opts: Parameters<typeof generateAnswer>[0],
  citations: GroundedAnswer["citations"],
): GroundedAnswer {
  if (!opts.chunks.length) {
    return {
      content:
        opts.fallbackMessage ||
        `I could not find that in ${opts.agentName}'s knowledge base. Try a more specific question, or ask to speak with a human.`,
      citations: [],
      suggestions: ["What can you help me with?", "How do I contact support?"],
      usedFallback: true,
      model: opts.model,
    };
  }

  const qTokens = tokenize(opts.query);
  const ranked = opts.chunks.flatMap((chunk, idx) =>
    splitSentences(chunk.content).map((sentence) => {
      const cleaned = sentence.replace(/^Q:\s*/i, "").replace(/^A:\s*/i, "").replace(/\s+/g, " ").trim();
      const lower = cleaned.toLowerCase();
      const hits = qTokens.filter((t) => lower.includes(t)).length;
      const isQuestion = /\?$/.test(cleaned) || /^Q:/i.test(sentence);
      return { sentence: cleaned, idx, hits, isQuestion, score: hits / Math.max(qTokens.length, 1) };
    }),
  );
  ranked.sort((a, b) => Number(a.isQuestion) - Number(b.isQuestion) || b.score - a.score || b.hits - a.hits);
  const picked: typeof ranked = [];
  for (const row of ranked) {
    if (!row.sentence || row.sentence.length < 24) continue;
    if (row.isQuestion && picked.length) continue;
    if (row.hits === 0 && picked.length) continue;
    const key = row.sentence.toLowerCase();
    if (picked.some((p) => p.sentence.toLowerCase() === key || p.sentence.toLowerCase().includes(key) || key.includes(p.sentence.toLowerCase()))) {
      continue;
    }
    picked.push(row);
    if (picked.length >= 3) break;
  }
  const usable = picked.length ? picked : ranked.filter((r) => !r.isQuestion).slice(0, 2);
  const body = usable
    .map((row) => `${row.sentence} [${row.idx + 1}]`)
    .join(" ");

  const intro =
    opts.personality === "friendly"
      ? "Here's what I found in the knowledge base."
      : "Based on the indexed knowledge:";

  return {
    content: `${intro} ${body}`,
    citations,
    suggestions: suggestFollowUps(opts.query, opts.chunks),
    usedFallback: true,
    model: opts.model,
  };
}

export function suggestFollowUps(query: string, chunks: RetrievedChunk[]) {
  const q = query.toLowerCase();
  const pool = [
    "What is the return window?",
    "How long does shipping take?",
    "Do you ship internationally?",
    "How do I reset SSO?",
    "What is included in the SLA?",
    "Where is customer data stored?",
    "How do I contact a human?",
  ];
  const fromChunks = chunks
    .flatMap((c) => splitSentences(c.content))
    .map((s) => s.replace(/\s+/g, " ").slice(0, 72))
    .filter((s) => s.endsWith("?") || /^(how|what|when|where|do|can|is)\b/i.test(s))
    .slice(0, 3);
  const suggestions = [...fromChunks, ...pool.filter((p) => !q.includes(p.slice(0, 12).toLowerCase()))];
  return Array.from(new Set(suggestions)).slice(0, 3);
}
