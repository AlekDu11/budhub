"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

/* Telegram Mini App bridge: https://core.telegram.org/bots/webapps */
type BtnApi = { show(): void; hide(): void; onClick(f: () => void): void; offClick(f: () => void): void; setParams?(p: Record<string, unknown>): void; setText?(t: string): void };
export type TgWebApp = {
  initData: string; platform: string; colorScheme: string;
  ready(): void; expand(): void; setHeaderColor(c: string): void; setBackgroundColor(c: string): void; setBottomBarColor?(c: string): void;
  disableVerticalSwipes?(): void; enableClosingConfirmation?(): void; disableClosingConfirmation?(): void;
  requestContact?(cb?: (ok: boolean) => void): void; openTelegramLink(u: string): void; openLink(u: string): void;
  BackButton: BtnApi; MainButton: BtnApi; HapticFeedback?: { impactOccurred(s: string): void; notificationOccurred(s: string): void };
};
export const tgApp = (): TgWebApp | null => {
  if (typeof window === "undefined") return null;
  const w = (window as unknown as { Telegram?: { WebApp?: TgWebApp } }).Telegram?.WebApp;
  return w && w.initData ? w : null;
};
/** Light vibration in Telegram, e.g. when a product goes into the cart. */
export const haptic = (kind: "light" | "success" = "light") => {
  const h = tgApp()?.HapticFeedback;
  if (!h) return;
  if (kind === "success") h.notificationOccurred("success"); else h.impactOccurred("light");
};

/**
 * Runs when the site is opened as a Mini App inside Telegram: logs the customer in from Telegram's signed data,
 * paints Telegram's bars in our colours, hides website-only parts and drives Telegram's Back button.
 */
export function TelegramApp() {
  const path = usePathname();
  const router = useRouter();
  const [on, setOn] = useState(false);

  useEffect(() => {
    // Telegram opens the Mini App with #tgWebAppData… in the URL; remember it for this session
    const inTg = /tgWebApp/.test(window.location.hash) || sessionStorage.getItem("tgapp") === "1";
    if (!inTg) return;
    sessionStorage.setItem("tgapp", "1");
    const s = document.createElement("script");
    s.src = "https://telegram.org/js/telegram-web-app.js?59";
    s.onload = async () => {
      const w = tgApp();
      if (!w) return;
      document.documentElement.classList.add("tgapp");
      w.ready(); w.expand();
      w.setHeaderColor("#15181C"); w.setBackgroundColor("#F4F5F6"); w.setBottomBarColor?.("#FFFFFF");
      w.disableVerticalSwipes?.();
      setOn(true);
      const r = await fetch("/api/auth/webapp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ initData: w.initData }), credentials: "include" }).then((x) => x.json()).catch(() => null);
      if (r?.ok) window.dispatchEvent(new Event("budhub:auth"));
    };
    document.head.appendChild(s);
  }, []);

  // Telegram's own Back button instead of the browser's
  useEffect(() => {
    const w = on ? tgApp() : null;
    if (!w) return;
    const back = () => router.back();
    if (path === "/") w.BackButton.hide(); else w.BackButton.show();
    w.BackButton.onClick(back);
    return () => w.BackButton.offClick(back);
  }, [on, path, router]);

  return null;
}
