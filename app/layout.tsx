import "@fontsource-variable/geologica";
import "@fontsource-variable/onest";
import "./globals.css";
import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth";

export const metadata: Metadata = {
  title: "budhub — металопрокат, фасад і будматеріали",
  description: "Один каталог трьох постачальників: актуальні ціни, наявність на складах, заявка за 2 хвилини.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
