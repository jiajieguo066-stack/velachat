"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ChatPanel } from "@/components/chat/chat-panel";

function EmbedInner() {
  const params = useParams<{ agentId: string }>();
  const search = useSearchParams();
  return (
    <div className="h-screen">
      <ChatPanel agentId={params.agentId} localeHint={search.get("lang") || undefined} />
    </div>
  );
}

export default function EmbedPage() {
  return (
    <Suspense>
      <EmbedInner />
    </Suspense>
  );
}
