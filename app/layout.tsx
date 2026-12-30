import "@fontsource-variable/geologica";
import "@fontsource-variable/onest";
import "./globals.css";
import type { Metadata } from "next";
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
  title: "DIYA TORG — техніка, інструмент і товари для дому з доставкою по Україні",
  description: "Інтернет-магазин DIYA TORG: понад 16 000 товарів — генератори, садова й агротехніка, мото і вело, інструмент, сантехніка, побутова техніка, посуд. Ціни оновлюються щодня, доставка по Україні, оптові ціни для підприємців.",
  openGraph: { siteName: "DIYA TORG", locale: "uk_UA", type: "website" },
  // ChatGPT Business Hub: confirms we own the site
  other: { "business-profile-verification": ["hMLzHNCms4dgd8lSZ1Dla3IScLnWjpqHvZ7KHldoSTw", "jIXAsUceHH-3G0z3ymoXTOe3FUpTGCc0TZO8cg2Qbbs"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body className="overflow-x-clip">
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
