import "@fontsource-variable/geologica";
import "@fontsource-variable/onest";
import "./globals.css";
import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth";
import { SiteChrome } from "@/components/SiteChrome";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { TelegramApp } from "@/components/TelegramApp";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.diyatorg.com"),
  title: "DIYA shop — техніка, інструмент і товари для дому з доставкою по Україні",
  description: "Інтернет-магазин DIYA shop: понад 16 000 товарів — генератори, садова й агротехніка, мото і вело, інструмент, сантехніка, побутова техніка, посуд. Ціни від імпортера щодня, доставка по Україні, оптові ціни для підприємців.",
  openGraph: { siteName: "DIYA shop", locale: "uk_UA", type: "website" },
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
        <Analytics />
        <SpeedInsights />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
