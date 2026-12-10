"use client";
import { useState } from "react";
import { useAuth } from "./auth";

export type ReviewData = { list: { name: string; rating: number; text: string; at: number }[]; avg: number; count: number };

const Star = ({ on, size = 18 }: { on: boolean; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={on ? "text-[#F5A524]" : "text-rule"}><path fill="currentColor" d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" /></svg>
);
export const Stars = ({ value, size }: { value: number; size?: number }) => (
  <span className="inline-flex" role="img" aria-label={`Оцінка ${value} з 5`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} on={i <= Math.round(value)} size={size} />)}</span>
);
const ending = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? "відгук" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "відгуки" : "відгуків");
export const reviewsLabel = (n: number) => `${n} ${ending(n)}`;

/** Reviews from buyers. Writing one needs proof of purchase: the logged-in account's order, or order number + phone. */
export function Reviews({ d, c, initial }: { d: string; c: number; initial: ReviewData }) {
  const { user } = useAuth();
  const [data, setData] = useState(initial);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [f, setF] = useState({ text: "", name: "", order: "", phone: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const field = "h-11 w-full rounded-xl border border-rule bg-card px-3.5 text-[15px] outline-none focus:border-ink";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return setErr("Поставте оцінку — від 1 до 5 зірок");
    if (f.text.trim().length < 10) return setErr("Напишіть хоча б кілька слів про товар");
    if (!user && (!f.order.trim() || f.phone.replace(/\D/g, "").length < 9)) return setErr("Вкажіть номер замовлення і телефон, з яким оформлювали");
    setBusy(true); setErr("");
    const r = await fetch("/api/reviews", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ d, c, rating, ...f }) }).catch(() => null);
    const j = await r?.json().catch(() => ({}));
    setBusy(false);
    if (!r?.ok) return setErr(j?.error || "Не вдалося надіслати. Спробуйте ще раз.");
    setDone(true); setOpen(false);
    fetch(`/api/reviews?c=${c}&t=${Date.now()}`).then((x) => x.json()).then(setData).catch(() => {});
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 id="reviews" className="scroll-mt-36 font-display text-[22px] font-semibold">Відгуки покупців</h2>
        {data.count > 0 && <span className="flex items-center gap-2 text-[15px]"><Stars value={data.avg} /><b className="tnum">{data.avg.toFixed(1)}</b><span className="text-graphite">· {reviewsLabel(data.count)}</span></span>}
      </div>

      {data.count === 0 && !done && <p className="mt-3 text-[15px] text-graphite">Відгуків ще немає. Купили цей товар у нас? Розкажіть іншим, як він вам.</p>}
      {done && <p className="mt-3 rounded-xl bg-leaf-soft px-4 py-3 text-[15px] text-leaf">Дякуємо! Ваш відгук опубліковано.</p>}

      {data.list.length > 0 && (
        <ul className="mt-4 space-y-3">
          {data.list.map((r, i) => (
            <li key={i} className="rounded-2xl bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <b className="text-[15px]">{r.name}</b>
                <Stars value={r.rating} size={16} />
                <span className="rounded-full bg-leaf-soft px-2 py-0.5 text-[12px] font-semibold text-leaf">Купив у нас</span>
                <span className="ml-auto text-[13px] text-mist">{new Date(r.at).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" })}</span>
              </div>
              <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{r.text}</p>
            </li>
          ))}
        </ul>
      )}

      {!open && !done && <button onClick={() => setOpen(true)} className="mt-4 h-11 rounded-xl border-2 border-ink px-5 text-[15px] font-semibold hover:bg-paper">Залишити відгук</button>}
      {open && (
        <form onSubmit={submit} noValidate className="mt-4 max-w-[640px] space-y-3 rounded-2xl bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)]">
          <p className="text-[14px] text-graphite">Відгуки можуть залишати лише покупці, які замовили цей товар у DIYA shop.</p>
          <fieldset>
            <legend className="text-[14px] font-medium">Ваша оцінка</legend>
            <div className="mt-1 flex" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map((i) => (
                <button key={i} type="button" onClick={() => { setRating(i); setErr(""); }} onMouseEnter={() => setHover(i)} aria-label={`${i} з 5`} aria-pressed={rating === i} className="grid h-11 w-11 place-items-center">
                  <Star on={i <= (hover || rating)} size={30} />
                </button>
              ))}
            </div>
          </fieldset>
          <label className="block text-[14px] font-medium">Відгук
            <textarea value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} rows={4} maxLength={2000} placeholder="Що сподобалось, що ні, як працює в справі" className="mt-1 w-full rounded-xl border border-rule bg-card px-3.5 py-2.5 text-[15px] outline-none focus:border-ink" />
          </label>
          <label className="block text-[14px] font-medium">Ім'я на сайті<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={60} placeholder="Як підписати відгук" className={`mt-1 ${field}`} /></label>
          {!user && (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-[14px] font-medium">Номер замовлення<input value={f.order} onChange={(e) => setF({ ...f, order: e.target.value })} inputMode="numeric" placeholder="10003" className={`mt-1 tnum ${field}`} /></label>
              <label className="block text-[14px] font-medium">Телефон із замовлення<input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} type="tel" inputMode="tel" placeholder="+380 67 123 45 67" className={`mt-1 tnum ${field}`} /></label>
            </div>
          )}
          {err && <p role="alert" className="text-[14px] text-[#B42318]">{err}</p>}
          <div className="flex gap-2">
            <button disabled={busy} className="h-11 rounded-xl bg-temper px-6 text-[15px] font-semibold text-white hover:bg-temper-deep disabled:opacity-60">{busy ? "Надсилаємо…" : "Опублікувати"}</button>
            <button type="button" onClick={() => setOpen(false)} className="h-11 rounded-xl px-4 text-[15px] text-graphite hover:text-ink">Скасувати</button>
          </div>
        </form>
      )}
    </div>
  );
}
