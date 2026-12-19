"use client";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

/** Google Analytics 4 (property «diyatorg.com», stream «DIYA TORG»). The measurement ID is public. */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-KLPP2PHN79";
type Gtag = (...a: unknown[]) => void;
const gtag: Gtag = (...a) => { const w = window as unknown as { gtag?: Gtag }; w.gtag?.(...a); };

/** Shop events for GA reports (add to cart, purchase). Safe to call when GA is off. */
export function track(event: string, params: Record<string, unknown>) { if (GA_ID) gtag("event", event, { currency: "UAH", ...params }); }

function PageViews() {
  const path = usePathname(), sp = useSearchParams();
  useEffect(() => { if (GA_ID) gtag("event", "page_view", { page_location: window.location.href, page_title: document.title }); }, [path, sp]);
  return null;
}

export function GoogleAnalytics() {
  // the team's own work in the CRM and cabinet is not shop traffic: keep it out of the reports
  const path = usePathname() ?? "";
  if (!GA_ID || /^\/(admin|cabinet)/.test(path)) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}',{send_page_view:false});`}</Script>
      <Suspense><PageViews /></Suspense>
    </>
  );
}
