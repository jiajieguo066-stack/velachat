import type { Metadata } from "next";
import { brand } from "../../brand.config";

export function absoluteUrl(path = "/") {
  return new URL(path, brand.url).toString();
}

export function pageMetadata(opts: {
  title: string;
  description?: string;
  path: string;
}): Metadata {
  const description = opts.description || brand.description;
  const url = absoluteUrl(opts.path);
  const languages: Record<string, string> = {};
  for (const locale of brand.locales) {
    languages[locale] = `${url}${url.includes("?") ? "&" : "?"}lang=${locale}`;
  }
  languages["x-default"] = url;
  return {
    title: opts.title,
    description,
    metadataBase: new URL(brand.url),
    alternates: {
      canonical: url,
      languages,
    },
    openGraph: {
      title: opts.title,
      description,
      url,
      siteName: brand.name,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description,
      creator: brand.twitter,
    },
  };
}

export function softwareJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: brand.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: brand.description,
    url: brand.url,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: "0",
      highPrice: "399",
      offerCount: 4,
    },
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
