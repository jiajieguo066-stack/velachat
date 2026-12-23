import type { CurrencyCode } from "../../brand.config";

/** Static display rates versus USD for marketing and billing previews. */
export const FX_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
};

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; locale: string; label: string }
> = {
  USD: { symbol: "$", locale: "en-US", label: "USD" },
  EUR: { symbol: "€", locale: "de-DE", label: "EUR" },
  GBP: { symbol: "£", locale: "en-GB", label: "GBP" },
};

export function convertFromUsd(amountUsd: number, currency: CurrencyCode) {
  return amountUsd * FX_RATES[currency];
}

export function formatMoney(amountUsd: number, currency: CurrencyCode) {
  const meta = CURRENCY_META[currency];
  const value = convertFromUsd(amountUsd, currency);
  return new Intl.NumberFormat(meta.locale, {
    style: "currency",
    currency,
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function detectCurrency(acceptLanguage?: string | null): CurrencyCode {
  const lang = (acceptLanguage || "").toLowerCase();
  if (lang.includes("en-gb") || lang.startsWith("en-gb")) return "GBP";
  if (
    lang.includes("de") ||
    lang.includes("fr") ||
    lang.includes("es") ||
    lang.includes("it") ||
    lang.includes("nl")
  ) {
    return "EUR";
  }
  return "USD";
}
