import "@fontsource-variable/geologica";
import "@fontsource-variable/onest";
import "./globals.css";
import type { Metadata } from "next";
import { HtmlLang } from "@/components/HtmlLang";
import { AuthProvider } from "@/components/auth";
import { SiteChrome } from "@/components/SiteChrome";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { Clarity } from "@/components/Clarity";
import { TelegramApp } from "@/components/TelegramApp";
import { COMPANY, hasPhone, phoneText } from "@/lib/company";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.diyatorg.com"),
  title: "DIYA TORG: техніка, інструмент і товари для дому в Україні",
  description: "Генератори, мотоблоки, мото і вело, інструмент, техніка для дому: 16 000+ товарів з наявності. Ціни щодня, доставка Новою Поштою, опт.",
  openGraph: { siteName: "DIYA TORG", locale: "uk_UA", type: "website" },
  // ChatGPT Business Hub: confirms we own the site
  other: { "business-profile-verification": "jIXAsUceHH-3G0z3ymoXTOe3FUpTGCc0TZO8cg2Qbbs" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" suppressHydrationWarning>
      <body className="overflow-x-clip">
        {/* the Russian pages say so before any script runs */}
        <script dangerouslySetInnerHTML={{ __html: 'if(/^\\/ru(\\/|$)/.test(location.pathname))document.documentElement.lang="ru"' }} />
        <HtmlLang />
        <AuthProvider>
          {children}
          <SiteChrome />
          <TelegramApp />
        </AuthProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([
          { "@context": "https://schema.org", "@type": "OnlineStore", "@id": "https://www.diyatorg.com/#store", name: "DIYA TORG", url: "https://www.diyatorg.com/", logo: "https://www.diyatorg.com/icon.svg",
            description: "Інтернет-магазин техніки, інструменту і товарів для дому: понад 16 000 товарів з наявності, роздріб і опт, доставка по Україні.",
            areaServed: { "@type": "Country", name: "Україна" }, currenciesAccepted: "UAH", sameAs: ["https://t.me/diyatorg_bot", "https://www.instagram.com/diyatorg/", "https://www.facebook.com/profile.php?id=61598205260283"],
            ...(COMPANY.legalName ? { legalName: COMPANY.legalName } : {}), ...(hasPhone() ? { telephone: phoneText() } : {}), ...(COMPANY.email ? { email: COMPANY.email } : {}) },
          { "@context": "https://schema.org", "@type": "WebSite", name: "DIYA TORG", url: "https://www.diyatorg.com/", inLanguage: "uk",
            potentialAction: { "@type": "SearchAction", target: "https://www.diyatorg.com/search?q={search_term_string}", "query-input": "required name=search_term_string" } },
        ]) }} />
        <Analytics />
        <SpeedInsights />
        <GoogleAnalytics />
        <Clarity />
      </body>
    </html>
  );
}
