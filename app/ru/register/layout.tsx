import type { Metadata } from "next";

// a service page: useful to people on the site, not a page to find in Google
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
