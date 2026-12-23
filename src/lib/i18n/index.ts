import { brand, type Locale } from "../../../brand.config";
import { dictionaries, type Dictionary } from "./dictionaries";

export { dictionaries, LOCALE_LABELS } from "./dictionaries";
export type { Dictionary };

export function isLocale(value: string | null | undefined): value is Locale {
  return !!value && (brand.locales as readonly string[]).includes(value);
}

export function normalizeLocale(value?: string | null): Locale {
  if (!value) return brand.defaultLocale;
  const lower = value.toLowerCase();
  if (isLocale(lower)) return lower;
  const short = lower.slice(0, 2);
  if (isLocale(short)) return short;
  if (lower.startsWith("zh")) return "zh";
  return brand.defaultLocale;
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] || dictionaries.en;
}

export function detectLocaleFromHeader(header?: string | null): Locale {
  if (!header) return brand.defaultLocale;
  const first = header.split(",")[0]?.trim();
  return normalizeLocale(first);
}

export const AUTO_TRANSLATE_LANGUAGES = [
  "en-US", "zh-CN", "es-ES", "fr-FR", "de-DE", "ja-JP", "pt-BR", "it-IT", "ru-RU",
  "nl-NL", "ko-KR", "ar-SA", "tr-TR", "pl-PL", "hi-IN", "da-DK", "fi-FI", "vi-VN",
  "he-IL", "fil-PH", "uk-UA", "sv-SE", "nb-NO", "th-TH", "id-ID", "ms-MY", "cs-CZ",
  "hu-HU", "el-GR", "ro-RO", "zh-TW", "en-GB",
];
