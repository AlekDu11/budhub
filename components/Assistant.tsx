"use client";
import { itemHref } from "@/lib/seo";
import Link from "@/components/L";
import { useEffect, useRef, useState } from "react";
import { fmt } from "@/lib/data";
import { openCallback } from "@/lib/leadStore";
import { useSearchIndex, searchHits, type Hit } from "./Search";
import { Ico, I } from "./Icons";
import { T, useRu } from "@/components/T";

type Msg = { me?: boolean; text: string; hits?: Hit[]; more?: string };

/** Answers to popular questions. Each entry: keywords (lowercase stems) and the answer. */
const faq: [string[], string][] = [
  [["знижк", "реєстрац", "дешевше", "−10", "10%"], "Якщо ви підприємець або купуєте оптом — зареєструйтесь (телефон та ім'я), і менеджер запропонує індивідуальні оптові ціни. Зареєструватися можна за 30 секунд — кнопка «Оптові ціни» вгорі сайту."],
  [["доставк", "нова пошта", "відправ", "сат", "привез"], "Відправляємо по всій Україні Новою Поштою, доставку оплачує покупець за тарифами перевізника. Інші варіанти доставки по Києву — за домовленістю з менеджером."],
  [["оплат", "пдв", "рахун", "карт", "наклад", "частин"], "Оплата: накладеним платежем при отриманні, безготівково за рахунком (для юросіб і ФОП). Спосіб оплати менеджер підтвердить, коли зателефонує щодо замовлення."],
  [["гаранті", "сервіс", "ремонт", "злама"], "На техніку діє гарантія виробника — строк і умови в гарантійному талоні. Якщо щось зламалося, напишіть менеджеру — підкажемо, куди звернутися."],
  [["поверн", "обмін", "не підійш"], "Повернути або обміняти товар належної якості можна протягом 14 днів, якщо він не був у використанні та збережено комплектацію. Напишіть менеджеру — він погодить відправку."],
  [["опт", "магазин", "дилер", "перепрод"], "Оптову ціну для магазинів і дилерів призначає менеджер після заявки, автоматично з реєстрацією вона не вмикається. Для великих замовлень у каталозі є табличний режим (перемикач «Таблиця (опт)»)."],
  [["наявн", "склад", "є в", "коли буде"], "Наявність показана на кожній картці та оновлюється щодня. Якщо товару немає — напишіть, підберемо аналог або привеземо під замовлення."],
  [["графік", "працюєте", "години", "вихідн"], "Менеджери працюють Пн–Пт з 8:00 до 18:00. Я відповідаю цілодобово, а заявки з сайту й Telegram менеджер опрацює в робочий час."],
];
/** Product questions: words that mean "find me a product". */
const productWords = ["генератор", "обігрівач", "конвектор", "мотоблок", "культиватор", "мотоцикл", "квадроцикл", "скутер", "велосипед", "самокат", "тример", "мотокос", "бензопил", "пила", "насос", "мотопомп", "шуруповерт", "дриль", "болгарк", "шліф", "мийк", "пилосос", "чайник", "мікрохвил", "холодильник", "пральн", "станці", "стабілізатор", "гірлянд", "обприскувач", "газонокосар", "трактор", "сковор", "каструл", "шланг", "компресор", "зварюв"];
const quick = ["Як отримати знижку?", "Доставка і оплата", "Підібрати генератор", "Підібрати обігрівач", "Гарантія і повернення", "Покликати менеджера"];

function answer(q: string, idx: Hit[] | null): Msg {
  const t = q.toLowerCase();
  if (/менеджер|людин|подзвон|зателефон|дзвінок/.test(t)) return { text: "Звісно! Натисніть «Замовити дзвінок» нижче — менеджер передзвонить у робочий час. Або напишіть нам у Telegram." };
  const pw = productWords.find((w) => t.includes(w));
  if (pw && idx) {
    const num = t.match(/(\d+[.,]?\d*)\s*(квт|kw|вт|л|см)/);
    let hits = searchHits(idx, pw).filter((h) => h[6]);
    if (num) { const n = num[1].replace(",", "."); const f = hits.filter((h) => h[2].toLowerCase().replace(",", ".").includes(n)); if (f.length) hits = f; }
    if (/дешев|бюджет|недорог/.test(t)) hits = [...hits].sort((a, b) => a[4] - b[4]);
    if (/потужн|найкращ|професій/.test(t)) hits = [...hits].sort((a, b) => b[4] - a[4]);
    if (hits.length) return { text: `Ось що є в наявності${num ? ` під ${num[0]}` : ""}. Натисніть на товар, щоб побачити характеристики, або уточніть: потужність, бюджет, для дому чи для роботи.`, hits: hits.slice(0, 4), more: pw };
    return { text: "Зараз такого товару немає в наявності. Залиште заявку — менеджер підбере аналог або привезе під замовлення." };
  }
  const f = faq.find(([ks]) => ks.some((k) => t.includes(k)));
  if (f) return { text: f[1] };
  if (/підібр|порад|який|яка|яку/.test(t)) return { text: "Напишіть, що саме шукаєте і для чого — наприклад, «генератор 3 кВт для дому» або «обігрівач на 20 м²», і я покажу варіанти з наявності." };
  return { text: "Я поки вчуся 🙂 Можу підказати про знижку, доставку, оплату, гарантію або підібрати товар — напишіть, що шукаєте. Складні питання передам менеджеру." };
}

/** AI consultant: instant answers to popular questions and product picks from the catalog. */
export function Assistant() {
  const isRu = useRu();
  const [open, setOpen] = useState(false);
  useEffect(() => { const o = () => setOpen(true); window.addEventListener("budhub:assistant", o); return () => window.removeEventListener("budhub:assistant", o); }, []);
  const [msgs, setMsgs] = useState<Msg[]>([{ text: "Вітаю! Я ваш особистий помічник. Допоможу підібрати техніку, розповім про доставку, оплату і знижки. Що вас цікавить?" }]);
  const [q, setQ] = useState("");
  const [typing, setTyping] = useState(false);
  const idx = useSearchIndex(open);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, typing]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  const ask = (text: string) => {
    if (!text.trim()) return;
    if (/покликати менеджера/i.test(text)) { setMsgs((m) => [...m, { me: true, text }, { text: "Передаю менеджеру — заповніть номер, і вам передзвонять." }]); openCallback("Питання з чату консультанта"); return; }
    const t = text === "Підібрати генератор" ? "генератор для дому" : text === "Підібрати обігрівач" ? "обігрівач" : text === "Гарантія і повернення" ? "гарантія і повернення" : text;
    const history = [...msgs, { me: true, text }];
    setMsgs(history);
    setQ(""); setTyping(true);
    const local = () => {
      const a = answer(t, idx);
      const extra = /гарантія і повернення/.test(t) ? [answer("повернення", idx)] : [];
      setMsgs((m) => [...m, a, ...extra]); setTyping(false);
    };
    // AI answer from our catalog; falls back to the built-in answers if the AI is unavailable
    fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lang: isRu ? "ru" : "uk", messages: history.slice(1).map((m) => ({ me: !!m.me, text: m.text })) }) })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j: { text: string; codes: number[] }) => {
        const found = (j.codes ?? []).map((c) => idx?.find((h) => h[0] === c)).filter(Boolean) as Hit[];
        setMsgs((m) => [...m, { text: j.text, hits: found.length ? found : undefined }]); setTyping(false);
      })
      .catch(local);
  };

  return (
    <div className="fixed bottom-20 right-3 z-50 flex flex-col items-end gap-3 md:bottom-5 md:right-5">
      {open && (
        <div role="dialog" aria-label="Особистий помічник" className="flex h-[min(600px,calc(100vh-120px))] w-[min(380px,calc(100vw-40px))] flex-col overflow-hidden rounded-[24px] bg-card shadow-[0_30px_70px_-15px_rgba(14,17,22,.45)] ring-1 ring-rule">
          <div className="flex items-center gap-3 bg-ink px-4 py-3.5 text-white">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[linear-gradient(135deg,#2343C4,#17784A)]"><Ico d={I.sparkle} className="h-5 w-5" /></span>
            <span className="flex-1 leading-tight"><span className="block text-[15px] font-semibold"><T>Ваш особистий помічник</T></span><span className="flex items-center gap-1.5 text-[12.5px] text-white/65"><span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" /><T>допоможе підібрати і заощадити · 24/7</T></span></span>
            <button onClick={() => setOpen(false)} aria-label="Закрити чат" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10"><Ico d={I.close} className="h-4 w-4" /></button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-paper p-4" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={m.me ? "flex justify-end" : ""}>
                <div className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-relaxed ${m.me ? "rounded-br-md bg-temper text-white" : "rounded-bl-md bg-card shadow-[inset_0_0_0_1px_var(--color-rule-soft)]"}`}>
                  <T>{m.text}</T>
                  {m.hits && (
                    <ul className="mt-2.5 space-y-1.5">
                      {m.hits.map((h) => (
                        <li key={h[0]}>
                          <Link href={itemHref(h[1], { c: h[0], n: h[2] })} onClick={() => setOpen(false)} className="flex items-center justify-between gap-2 rounded-xl bg-paper px-3 py-2 hover:bg-temper-soft">
                            <span className="line-clamp-2 text-[13px] font-semibold leading-snug">{h[2]}</span>
                            <span className="tnum flex-none text-[13px] font-semibold text-temper">{h[4] ? `${fmt(h[4])} грн` : "за запитом"}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  {m.more && <Link href={`/search?q=${encodeURIComponent(m.more)}`} onClick={() => setOpen(false)} className="mt-2 inline-block text-[13.5px] font-semibold text-temper hover:underline"><T>Усі варіанти</T></Link>}
                </div>
              </div>
            ))}
            {typing && <div className="w-16 rounded-2xl rounded-bl-md bg-card px-3.5 py-3 text-center text-mist shadow-[inset_0_0_0_1px_var(--color-rule-soft)]">•••</div>}
            {msgs.length < 3 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {quick.map((x) => <button key={x} onClick={() => ask(x)} className="rounded-full bg-card px-3 py-1.5 text-[13px] font-semibold text-temper shadow-[inset_0_0_0_1px_var(--color-temper)] hover:bg-temper-soft">{x}</button>)}
              </div>
            )}
            <div ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="flex items-center gap-2 border-t border-rule bg-card p-3">
            <label htmlFor="ai-q" className="sr-only"><T>Ваше питання</T></label>
            <input id="ai-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Напишіть питання…" autoComplete="off" className="h-11 min-w-0 flex-1 rounded-xl bg-paper px-3.5 text-[15px] outline-none focus:ring-2 focus:ring-temper/30" />
            <button aria-label="Надіслати" className="grid h-11 w-11 place-items-center rounded-xl bg-temper text-white hover:bg-temper-deep"><Ico d={I.send} /></button>
          </form>
          <div className="flex items-center justify-between gap-2 border-t border-rule-soft bg-card px-3 py-2 text-[12.5px]">
            <button onClick={() => openCallback("Питання з чату консультанта")} className="font-semibold text-graphite hover:text-ink"><T>Замовити дзвінок</T></button>
            <a href="#" className="font-semibold text-[#229ED9]"><T>Написати в Telegram</T></a>
          </div>
        </div>
      )}
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Особистий помічник: допоможе підібрати товар і заощадити" className="max-md:hidden flex h-14 items-center gap-2.5 rounded-full bg-[linear-gradient(135deg,#2343C4,#18308F)] pl-2 pr-5 text-[15px] font-semibold text-white shadow-[0_12px_32px_-8px_rgba(35,67,196,.6)] hover:brightness-110">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-white/15"><Ico d={open ? I.close : I.sparkle} /></span>
        {open ? <T>Закрити</T> : <span className="text-left leading-tight"><span className="block"><T>Особистий помічник</T></span><span className="block text-[11.5px] font-medium text-white/75"><T>підбере і допоможе заощадити</T></span></span>}
      </button>
    </div>
  );
}
