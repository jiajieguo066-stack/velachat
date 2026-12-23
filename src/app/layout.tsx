import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { brand, brandTitle } from "../../brand.config";
import { CookieBanner } from "@/components/cookie-banner";
import { Providers } from "@/components/providers";
import { pageMetadata } from "@/lib/seo";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  ...pageMetadata({ title: brandTitle(), path: "/" }),
  applicationName: brand.name,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${jakarta.variable} antialiased`}>
        <Providers>
          {children}
          <CookieBanner />
        </Providers>
      </body>
    </html>
  );
}
