"use client";
import { useEffect, useRef, useState } from "react";
import { T } from "@/components/T";

const TgIcon = () => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="m21 4-18 7 6 2 2 6 3-4 5 4z" /></svg>;

/**
 * Login through our Telegram bot: opens Telegram, the user taps «Поділитися номером», and this page logs in by itself.
 * On a computer without the Telegram app, the official login window is offered as well.
 */
export function TelegramLogin({ onNoBot, next = "/cabinet" }: { onNoBot?: () => void; next?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [bot, setBot] = useState<string | null>(null);
  const [wait, setWait] = useState<{ t: string; url: string } | null>(null);
  const [alt, setAlt] = useState(false);
  useEffect(() => { fetch("/api/auth/config").then((r) => r.json()).then((j) => setBot(j.bot || "")).catch(() => setBot("")); }, []);
  useEffect(() => { if (bot === "") onNoBot?.(); }, [bot, onNoBot]);

  // once Telegram is opened, check every 2 s whether the bot confirmed the login
  useEffect(() => {
    if (!wait) return;
    const iv = setInterval(() => fetch(`/api/auth/tg-poll?t=${wait.t}`).then((r) => r.json()).then((j) => { if (j.ok) { clearInterval(iv); window.location.href = next; } }).catch(() => {}), 2000);
    const stop = setTimeout(() => clearInterval(iv), 15 * 60 * 1000);
    return () => { clearInterval(iv); clearTimeout(stop); };
  }, [wait, next]);

  useEffect(() => {
    if (!alt || !bot || !box.current) return;
    box.current.innerHTML = "";
    const s = document.createElement("script");
    s.src = "https://telegram.org/js/telegram-widget.js?22";
    s.async = true;
    s.setAttribute("data-telegram-login", bot);
    s.setAttribute("data-size", "large");
    s.setAttribute("data-radius", "12");
    s.setAttribute("data-auth-url", "/api/auth/telegram");
    box.current.appendChild(s);
  }, [alt, bot]);

  // logins that finish in another tab land in the cabinet, which then forwards here (e.g. back to a CRM invitation)
  const remember = () => { if (next !== "/cabinet") try { localStorage.setItem("after_login", JSON.stringify({ u: next, t: Date.now() })); } catch {} };
  useEffect(() => { if (alt) remember(); }, [alt]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = async () => {
    remember();
    const tab = window.open("", "_blank");
    const j = await fetch("/api/auth/tg-start", { method: "POST" }).then((r) => r.json()).catch(() => null);
    if (!j?.url) { tab?.close(); return; }
    setWait(j);
    if (tab) tab.location.href = j.url; else window.location.href = j.url;
  };

  if (bot === null) return <div className="h-12 animate-pulse rounded-xl bg-rule-soft" />;
  if (!bot) return null;
  return (
    <div className="space-y-3">
      <button onClick={start} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#229ED9] text-[16px] font-semibold text-white hover:bg-[#1C8BC0]"><TgIcon /><T>Увійти через Telegram</T></button>
      {wait ? (
        <p className="text-[14px] leading-relaxed text-graphite">
          <T>У Telegram натисніть</T> <b>«Старт»</b><T>, потім</T> <b>«Поділитися номером»</b> <T>— і ця сторінка сама перейде в кабінет.</T>{" "}
          <a href={wait.url} target="_blank" rel="noreferrer" className="font-semibold text-temper underline"><T>Telegram не відкрився?</T></a>
        </p>
      ) : (
        <p className="text-[13.5px] text-graphite"><T>Без паролів і SMS: бот попросить поділитися номером — одна кнопка.</T></p>
      )}
      {!alt ? (
        <button onClick={() => setAlt(true)} className="text-[13.5px] font-semibold text-graphite underline-offset-2 hover:text-ink hover:underline"><T>Немає Telegram на цьому пристрої? Увійти через вікно Telegram</T></button>
      ) : (
        <div ref={box} className="flex min-h-12 justify-center" />
      )}
    </div>
  );
}
