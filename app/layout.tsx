import "@fontsource-variable/geologica";
import "@fontsource-variable/onest";
import "./globals.css";
import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth";
import { SiteChrome } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "ДІЯ БудТорг Хаб — техніка, інструмент і товари для дому з доставкою по Україні",
  description: "Металопрокат, фасадні та будівельні матеріали, агро, мото і вело техніка. Ціни оновлюються щодня, −10% після реєстрації.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body className="overflow-x-clip">
        <AuthProvider>
          {children}
          <SiteChrome />
        </AuthProvider>
      </body>
    </html>
  );
}
