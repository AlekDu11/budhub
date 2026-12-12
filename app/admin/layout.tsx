import type { Metadata } from "next";
import { AdminProvider } from "@/components/AdminShell";

export const metadata: Metadata = { title: "CRM — DIYA TORG", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminProvider>{children}</AdminProvider>;
}
