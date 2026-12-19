"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Microsoft Clarity (heatmaps and session replays), project «diyatorg.com». The ID is public.
 * The script tag must not have id="clarity": the browser would expose it as window.clarity and the tag would never start. */
const CLARITY_ID = "zv5jbe1mqj";

/** Loaded after the page is idle, so it doesn't slow the site. Never on the CRM or the customer cabinet: those show people's names and phones. */
export function Clarity() {
  const path = usePathname() ?? "";
  const hidden = /^\/(admin|cabinet|account)/.test(path);
  // moving inside the site to the CRM or cabinet: pause recording, resume when back
  // (window.clarity is not always a function once the tag has loaded, so call it only when it is, and never let it break the page)
  useEffect(() => {
    try { const c = (window as unknown as { clarity?: unknown }).clarity; if (typeof c === "function") c(hidden ? "stop" : "start"); } catch {}
  }, [hidden]);
  if (hidden) return null;
  return (
    <Script id="ms-clarity-tag" strategy="lazyOnload">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}</Script>
  );
}
