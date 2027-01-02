"use client";
import { itemHref } from "@/lib/seo";
import { Fragment, Suspense, useEffect, useState } from "react";
import Link from "@/components/L";
import { useRouter, useSearchParams } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/components/auth";
import { T, useT } from "@/components/T";
import { isRuPath } from "@/lib/lang";

type Line = { c: string; name: string; price: number; qty: number; disc?: number };
type Ord = { id: number; at: number; lines: Line[]; total: number; status: string; note: string; ttn: string; inv_no: number | null; inv_at: number | null; wb_no: number | null; wb_at: number | null };
type Often = { c: string; d: string; code: number; name: string; times: number; qty: number; price: number | null; reg: number | null; stock: number };

const th = "bg-[#e8f0fb] px-3 py-2.5 text-left text-[12.5px] font-semibold text-[#374151]";
const td = "border-t border-[#edf1f5] px-3 py-2.5 align-top";
const card = "rounded-lg border border-[#dde3ea] bg-white p-4";
const small = "inline-flex h-8 items-center rounded-md border border-[#d5dbe3] bg-white px-2.5 text-[13px] font-medium text-[#2563eb] underline-offset-2 hover:border-[#2563eb] hover:underline";
const m2 = (n: number) => `${n.toLocaleString("uk-UA", { maximumFractionDigits: 2 })} ₴`;
const dt = (t: number) => new Date(Number(t)).toLocaleString("uk-UA", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Kyiv" });
const ST: Record<string, [string, string]> = {
  new: ["Нове", "bg-[#fef3c7] text-[#92400e]"], confirmed: ["Підтверджено", "bg-[#dcfce7] text-[#15803d]"], work: ["В роботі", "bg-[#dbeafe] text-[#1d4ed8]"],
  invoiced: ["Підтверджено", "bg-[#dcfce7] text-[#15803d]"], paid: ["В роботі", "bg-[#dbeafe] text-[#1d4ed8]"], shipped: ["Відправлено", "bg-[#e0e7ff] text-[#4338ca]"],
  done: ["Виконано", "bg-[#e5e7eb] text-[#374151]"], cancelled: ["Скасовано", "bg-[#fde8e8] text-[#c81e1e]"],
};

/** The client's cabinet, in the look of the team's optbudtorg cabinet: Telegram, numbers, documents, order history, «Часто замовляєте». */
function Cabinet() {
  const { user, signOut, signIn, addToCart } = useAuth();
  const tr = useT();
  const router = useRouter();
  const welcome = useSearchParams().get("welcome") === "1";
  const [orders, setOrders] = useState<Ord[] | null>(null);
  const [often, setOften] = useState<Often[]>([]);
  const [tg, setTg] = useState(false);
  const [qty, setQty] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const [added, setAdded] = useState("");
  useEffect(() => {
    if (!user) return;
    try {
      const a = JSON.parse(localStorage.getItem("after_login") || "null") as { u: string; t: number } | null;
      if (a && a.u.startsWith("/") && Date.now() - a.t < 30 * 60 * 1000) { localStorage.removeItem("after_login"); router.replace(a.u); }
    } catch {}
  }, [user, router]);
  useEffect(() => {
    if (!user) return;
    fetch("/api/me").then((r) => r.json()).then((j) => { setOrders(j.orders ?? []); setOften(j.often ?? []); setTg(!!j.user?.tg); }).catch(() => setOrders([]));
  }, [user]);

  if (!user)
    return (
      <main className="mx-auto max-w-[560px] px-5 py-24 text-center">
        <h1 className="font-display text-[36px] font-semibold tracking-[-0.03em]"><T>Мій кабінет</T></h1>
        <p className="mt-3 text-[16px] text-graphite"><T>Увійдіть, щоб бачити замовлення, рахунки і видаткові.</T></p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/register?login=1" className="rounded-xl border border-ink px-6 py-3 text-[15px] font-semibold"><T>Увійти</T></Link>
          <Link href="/register" className="rounded-xl bg-temper px-6 py-3 text-[15px] font-semibold text-white"><T>Зареєструватися</T></Link>
        </div>
      </main>
    );

  const list = orders ?? [];
  const ok = list.filter((o) => o.status !== "cancelled");
  const sum = ok.reduce((s, o) => s + Number(o.total), 0);
  const docs = list.flatMap((o) => [
    o.inv_no ? { k: `i${o.inv_no}`, href: `/api/me/orders/${o.id}/doc?kind=invoice`, t: `Рахунок на оплату № ${o.inv_no}`, at: o.inv_at, id: o.id } : null,
    o.wb_no ? { k: `w${o.wb_no}`, href: `/api/me/orders/${o.id}/doc?kind=waybill`, t: `Видаткова накладна № ${o.wb_no}`, at: o.wb_at, id: o.id } : null,
  ].filter(Boolean) as { k: string; href: string; t: string; at: number | null; id: number }[]);
  const connect = async () => {
    const r = await fetch("/api/me/tg-link", { method: "POST" }).then((x) => x.json()).catch(() => null);
    if (r?.url) window.open(r.url, "_blank"); else alert(tr("Не вдалося відкрити Telegram. Спробуйте пізніше."));
  };
  const add = (f: Often) => {
    const n = Math.max(1, Number(qty[f.c] ?? f.qty) || 1);
    if (!f.price) return;
    addToCart({ c: f.c, d: f.d, name: f.name, price: f.price, reg: f.reg ?? f.price, qty: n });
    setAdded(f.c); setTimeout(() => setAdded(""), 1500);
  };

  return (
    <main className="crm mx-auto max-w-[1000px] px-4 pb-10 pt-6 text-[#1f2937]">
      {welcome && <div className="mb-4 rounded-lg bg-[#dcfce7] px-4 py-3 text-[14.5px] text-[#15803d]"><T>Готово, ви увійшли. Заповніть дані нижче — і наступні замовлення оформлюватимуться швидше.</T></div>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] font-bold"><T>Мій кабінет</T></h1>
        <span className="flex flex-wrap gap-2">
          {(user.role === "owner" || user.role === "manager") && <Link href="/admin" className="inline-flex h-9 items-center rounded-lg bg-[#2563eb] px-3 text-[13.5px] font-semibold text-white"><T>Адмінка</T></Link>}
          <Link href="/catalog" className="inline-flex h-9 items-center rounded-lg border border-[#d5dbe3] bg-white px-3 text-[13.5px] font-medium text-[#2563eb]"><T>Каталог</T></Link>
          <button onClick={() => { signOut(); router.push(isRuPath(window.location.pathname) ? "/ru" : "/"); }} className="inline-flex h-9 items-center rounded-lg border border-[#d5dbe3] bg-white px-3 text-[13.5px] font-medium text-[#2563eb]"><T>Вийти</T></button>
        </span>
      </div>

      <section className={`${card} mt-3`}>
        <h2 className="text-[15px] font-bold"><T>Сповіщення в Telegram</T></h2>
        {tg ? <p className="mt-1 text-[14px] text-[#15803d]"><T>Підключено</T>{user.tg_user ? ` (@${user.tg_user})` : ""}: <T>статуси замовлень, рахунки і ТТН приходять у Telegram.</T></p> : <>
          <p className="mt-1 text-[14px] text-[#6b7280]"><T>Отримуйте повідомлення про зміну статусу замовлень і нові рахунки прямо в Telegram.</T></p>
          <button onClick={connect} className="mt-3 inline-flex h-10 items-center rounded-lg bg-[#2563eb] px-4 text-[14px] font-semibold text-white hover:bg-[#1d4ed8]"><T>Підключити Telegram</T></button>
        </>}
      </section>

      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[[String(list.length), "замовлень"], [m2(sum), "загальна сума"], [ok.length ? m2(Math.round((sum / ok.length) * 100) / 100) : "—", "середній чек"], [list[0] ? new Date(Number(list[0].at)).toLocaleDateString("uk-UA") : "—", "останнє замовлення"]].map(([v, k]) => (
          <div key={k} className="rounded-lg border border-[#dde3ea] bg-white px-3.5 py-3"><div className="text-[20px] font-bold tabular-nums">{v}</div><div className="text-[12.5px] text-[#6b7280]"><T>{k}</T></div></div>
        ))}
      </div>

      <section className={`${card} mt-3`}>
        <h2 className="mb-3 text-[15px] font-bold"><T>Рахунки</T></h2>
        {!docs.length ? <p className="text-[14px] text-[#6b7280]"><T>Рахунки й видаткові з'являться тут, щойно менеджер їх виставить.</T></p> : (
          <div className="overflow-x-auto rounded-lg border border-[#dde3ea]"><table className="w-full border-collapse text-[14px]">
            <thead><tr><th className={th}><T>Файл</T></th><th className={th}><T>Дата</T></th><th className={th}><T>Замовлення</T></th></tr></thead>
            <tbody>{docs.map((d) => <tr key={d.k}><td className={td}><a href={d.href} target="_blank" rel="noreferrer" className="text-[#2563eb] hover:underline">{tr(d.t.replace(/ № .*/, ""))}{d.t.replace(/^[^№]*/, " ")}</a></td><td className={`${td} tabular-nums`}>{d.at ? dt(d.at) : "—"}</td><td className={td}>№{d.id}</td></tr>)}</tbody>
          </table></div>
        )}
      </section>

      <section className={`${card} mt-3`}>
        <h2 className="mb-3 text-[15px] font-bold"><T>Історія замовлень</T></h2>
        {!orders ? <div className="h-24 animate-pulse rounded-lg bg-[#f1f5f9]" /> : !list.length ? (
          <p className="text-[14px] text-[#6b7280]"><T>Замовлень поки немає.</T> <Link href="/catalog" className="text-[#2563eb] hover:underline"><T>Перейти до каталогу</T></Link></p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-[#dde3ea]"><table className="w-full border-collapse text-[14px]">
            <thead><tr><th className={th}>№</th><th className={th}><T>Дата</T></th><th className={th}><T>Статус</T></th><th className={`${th} text-right`}><T>Позицій</T></th><th className={`${th} text-right`}><T>Сума</T></th><th className={th}><T>Коментар</T></th><th className={th} /></tr></thead>
            <tbody>{list.map((o) => {
              const st = ST[o.status] ?? ST.new;
              return (
                <Fragment key={o.id}>
                  <tr className="cursor-pointer hover:bg-[#f8fafc]" onClick={() => setOpen(open === o.id ? null : o.id)}>
                    <td className={`${td} font-bold`}>{o.id}</td><td className={`${td} whitespace-nowrap tabular-nums`}>{dt(o.at)}</td>
                    <td className={td}><span className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${st[1]}`}><T>{st[0]}</T></span>{o.ttn && <span className="mt-1 block text-[12.5px] text-[#6b7280]">ТТН {o.ttn}</span>}</td>
                    <td className={`${td} text-right`}>{o.lines.length}</td><td className={`${td} whitespace-nowrap text-right font-bold tabular-nums`}>{m2(Number(o.total))}</td>
                    <td className={`${td} text-[13.5px]`}>{o.note}</td>
                    <td className={td} onClick={(e) => e.stopPropagation()}><span className="flex justify-end gap-1.5">
                      <a href={`/api/me/orders/${o.id}/xlsx`} className={small}>Excel</a>
                      {o.inv_no && <a href={`/api/me/orders/${o.id}/doc?kind=invoice`} target="_blank" rel="noreferrer" className={small}><T>Рахунок</T></a>}
                      {o.wb_no && <a href={`/api/me/orders/${o.id}/doc?kind=waybill`} target="_blank" rel="noreferrer" className={small}><T>Видаткова</T></a>}
                    </span></td>
                  </tr>
                  {open === o.id && (
                    <tr><td colSpan={7} className="border-t border-[#edf1f5] bg-[#f8fafc] px-3 py-2">
                      <ul className="text-[13.5px]">{o.lines.map((l) => { const [d, c] = l.c.split(":"); return <li key={l.c} className="flex justify-between gap-3 py-1"><Link href={itemHref(d, { c: Number(c), n: l.name })} className="hover:text-[#2563eb]"><span className="text-[#6b7280]">{c}</span> · {l.name}</Link><span className="whitespace-nowrap tabular-nums">{l.qty} × {m2(Math.round(l.price * (1 - (l.disc ?? 0) / 100) * 100) / 100)}</span></li>; })}</ul>
                    </td></tr>
                  )}
                </Fragment>
              );
            })}</tbody>
          </table></div>
        )}
      </section>

      {often.length > 0 && (
        <section className={`${card} mt-3`}>
          <h2 className="mb-3 text-[15px] font-bold"><T>Часто замовляєте</T></h2>
          <div className="overflow-x-auto rounded-lg border border-[#dde3ea]"><table className="w-full border-collapse text-[14px]">
            <thead><tr><th className={th}><T>Код</T></th><th className={th}><T>Найменування</T></th><th className={`${th} text-right`}><T>Разів</T></th><th className={`${th} text-right`}><T>Ціна зараз</T></th><th className={`${th} text-right`}><T>Залишок</T></th><th className={th}><T>Додати в кошик</T></th></tr></thead>
            <tbody>{often.map((f) => (
              <tr key={f.c}>
                <td className={`${td} text-[#6b7280]`}>{f.code}</td>
                <td className={td}><Link href={itemHref(f.d, { c: f.code, n: f.name })} className="hover:text-[#2563eb]">{f.name}</Link></td>
                <td className={`${td} text-right text-[#2563eb]`}>{f.times}</td>
                <td className={`${td} text-right font-bold tabular-nums`}>{f.price ? f.price.toLocaleString("uk-UA") : "—"}</td>
                <td className={`${td} text-right font-semibold tabular-nums ${f.stock > 0 ? "text-[#15803d]" : "text-[#c81e1e]"}`}>{f.stock > 0 ? f.stock.toLocaleString("uk-UA") : tr("немає")}</td>
                <td className={td}><span className="flex gap-1.5">
                  <input aria-label={`${tr("Кількість")}: ${f.name}`} inputMode="numeric" value={qty[f.c] ?? String(f.qty || 1)} onChange={(e) => setQty({ ...qty, [f.c]: e.target.value })} className="h-9 w-20 rounded-md border border-[#d5dbe3] px-2 text-[14px] tabular-nums" />
                  <button onClick={() => add(f)} disabled={!f.price} aria-label={`${tr("Додати в кошик")}: ${f.name}`} className={`h-9 w-9 rounded-md text-[16px] font-bold text-white disabled:opacity-40 ${added === f.c ? "bg-[#16a34a]" : "bg-[#2563eb] hover:bg-[#1d4ed8]"}`}>{added === f.c ? "✓" : "+"}</button>
                </span></td>
              </tr>
            ))}</tbody>
          </table></div>
        </section>
      )}

      <form onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        fetch("/api/me", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(f) }).then((r) => { if (r.ok) { signIn({ ...user, ...f }); setSaved(true); } });
      }} onChange={() => setSaved(false)} className={`${card} mt-3`}>
        <h2 className="text-[15px] font-bold"><T>Мої дані</T></h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {([["company", "ФОП / компанія", user.company, "ТОВ «…» або ФОП Іваненко"], ["name", "Контактна особа", user.name, ""], ["phone", "Телефон", user.phone, "+380 67 123 45 67"], ["email", "Email", user.email, "для рахунків і документів"], ["edrpou", "ЄДРПОУ / ІПН", user.edrpou, "для рахунків з ПДВ"], ["city", "Місто", user.city, "Київ"], ["np", "Відділення Нової Пошти", user.np, "№ 25 або адреса для кур'єра"]] as const).map(([k, l, v, ph]) => (
            <label key={k} className="block"><span className="text-[12.5px] text-[#6b7280]"><T>{l}</T></span><input name={k} defaultValue={v ?? ""} placeholder={tr(ph)} className="mt-1 h-10 w-full rounded-lg border border-[#d5dbe3] px-3 text-[14px] outline-none focus:border-[#2563eb]" /></label>
          ))}
        </div>
        <button className="mt-3 inline-flex h-10 items-center rounded-lg bg-[#2563eb] px-4 text-[14px] font-semibold text-white">{tr(saved ? "Збережено ✓" : "Зберегти")}</button>
      </form>
    </main>
  );
}

export default function Page() {
  return (
    <>
      <Header />
      <Suspense><Cabinet /></Suspense>
      <Footer />
    </>
  );
}
