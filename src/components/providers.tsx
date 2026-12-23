"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { brand, type CurrencyCode, type Locale } from "../../brand.config";
import { detectCurrency } from "@/lib/currency";
import { getDictionary, normalizeLocale, type Dictionary } from "@/lib/i18n";
import { detectBrowserTimeZone } from "@/lib/time";

type Ctx = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  timezone: string;
  dict: Dictionary;
  consent: "unknown" | "essential" | "all";
  setConsent: (value: "essential" | "all") => void;
};

const AppContext = createContext<Ctx | null>(null);

function readCookie(name: string) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((row) => row.startsWith(name + "="));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax`;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(brand.defaultLocale);
  const [currency, setCurrencyState] = useState<CurrencyCode>("USD");
  const [timezone, setTimezone] = useState("UTC");
  const [consent, setConsentState] = useState<"unknown" | "essential" | "all">("unknown");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nextLocale = normalizeLocale(
      params.get("lang") || readCookie(`${brand.cookiePrefix}_locale`) || navigator.language,
    );
    const nextCurrency = (readCookie(`${brand.cookiePrefix}_currency`) as CurrencyCode) || detectCurrency(navigator.language);
    setLocaleState(nextLocale);
    setCurrencyState(brand.currencies.includes(nextCurrency) ? nextCurrency : "USD");
    setTimezone(detectBrowserTimeZone());
    const stored = localStorage.getItem(`${brand.cookiePrefix}_consent`);
    if (stored === "essential" || stored === "all") setConsentState(stored);
    document.documentElement.lang = nextLocale;
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      locale,
      setLocale: (next) => {
        setLocaleState(next);
        writeCookie(`${brand.cookiePrefix}_locale`, next);
        document.documentElement.lang = next;
      },
      currency,
      setCurrency: (next) => {
        setCurrencyState(next);
        writeCookie(`${brand.cookiePrefix}_currency`, next);
      },
      timezone,
      dict: getDictionary(locale),
      consent,
      setConsent: (next) => {
        setConsentState(next);
        localStorage.setItem(`${brand.cookiePrefix}_consent`, next);
      },
    }),
    [locale, currency, timezone, consent],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within Providers");
  return ctx;
}
