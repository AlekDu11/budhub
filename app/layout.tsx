import "@fontsource-variable/geologica";
import "@fontsource-variable/onest";
import "./globals.css";
import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth";
import { SiteChrome } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "budhub — металопрокат, фасад і будматеріали",
  description: "Один каталог трьох постачальників: актуальні ціни, наявність на складах, заявка за 2 хвилини.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>
        <AuthProvider>
          {children}
          <SiteChrome />
        </AuthProvider>
      </body>
    </html>
  );
}
