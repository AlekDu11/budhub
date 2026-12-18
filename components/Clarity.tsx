"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Microsoft Clarity (heatmaps and session replays), project «diyatorg.com». The ID is public. */
const CLARITY_ID = "zv5jbe1mqj";

/** Loaded after the page is idle, so it doesn't slow the site. Never on the CRM or the customer cabinet: those show people's names and phones. */
export function Clarity() {
  const path = usePathname() ?? "";
  const hidden = /^\/(admin|cabinet|account)/.test(path);
  // moving inside the site to the CRM or cabinet: pause recording, resume when back
  useEffect(() => { const c = (window as unknown as { clarity?: (a: string) => void }).clarity; c?.(hidden ? "stop" : "start"); }, [hidden]);
  if (hidden) return null;
  return (
    <Script id="clarity" strategy="lazyOnload">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}</Script>
  );
}
