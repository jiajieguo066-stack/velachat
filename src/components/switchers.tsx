"use client";

import { brand, type CurrencyCode, type Locale } from "../../brand.config";
import { LOCALE_LABELS } from "@/lib/i18n";
import { useApp } from "./providers";

export function LanguageSwitcher() {
  const { locale, setLocale, dict } = useApp();
  return (
    <label className="inline-flex items-center gap-2 text-xs text-muted">
      <span className="sr-only">{dict.nav.language}</span>
      <select
        className="max-w-[7.5rem] rounded-full border border-line bg-white px-2 py-1 text-xs text-ink"
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
      >
        {brand.locales.map((code) => (
          <option key={code} value={code}>
            {LOCALE_LABELS[code]}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CurrencySwitcher() {
  const { currency, setCurrency, dict } = useApp();
  return (
    <label className="inline-flex items-center gap-2 text-xs text-muted">
      <span className="sr-only">{dict.nav.currency}</span>
      <select
        className="max-w-[7.5rem] rounded-full border border-line bg-white px-2 py-1 text-xs text-ink"
        value={currency}
        onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
      >
        {brand.currencies.map((code) => (
          <option key={code} value={code}>
            {code}
          </option>
        ))}
      </select>
    </label>
  );
}
