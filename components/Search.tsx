"use client";
import { itemHref } from "@/lib/seo";
import Link from "@/components/L";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { fmt } from "@/lib/data";
import { techCats, techImg, techHref, subCount, type TechId } from "@/lib/tech";
import { useMedia } from "./RealCatalog";
import { DirIcon, Ico, I } from "./Icons";
import { matchQuery } from "@/lib/ruua";
import { T, useT } from "@/components/T";

/** [code, section, name as buyers search it, subcategory, price, old price, in stock, supplier name] */
export type Hit = [number, TechId, string, string, number, number, number, string?];
let idxCache: Promise<Hit[]> | null = null;
export function useSearchIndex(enabled = true) {
  const [idx, setIdx] = useState<Hit[] | null>(null);
  useEffect(() => {
    if (!enabled) return;
    idxCache ??= fetch("/data/search.json").then((r) => r.json()).catch(() => []);
    idxCache.then(setIdx);
  }, [enabled]);
  return idx;
}

const norm = (s: string) => s.toLowerCase().replace(/[’'`"«»]/g, "").replace(/ё/g, "е");
/** Every word of the query (in Ukrainian, Russian or the wrong keyboard layout) must appear in name, subcategory or code. */
export function searchHits(idx: Hit[], q: string): Hit[] {
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const found = strictHits(idx, q, words);
  if (found.length) return found;
  // nothing for all the words: drop one word at a time, the last ones first ("квадроцикл детский" → "квадроцикл")
  for (let i = words.length - 1; i >= 0 && words.length > 1; i--) {
    const rest = words.filter((_, j) => j !== i);
    const r = strictHits(idx, rest.join(" "), rest);
    if (r.length) return r;
  }
  return [];
}

function strictHits(idx: Hit[], q: string, words: string[]) {
  return idx
    .filter((h) => matchQuery(`${h[2]} ${h[7] ?? ""} ${h[3]} ${h[0]}`, q))
    .sort((a, b) => b[6] - a[6] || (norm(a[2]).startsWith(words[0]) ? -1 : 0) - (norm(b[2]).startsWith(words[0]) ? -1 : 0));
}

export function SearchBox({ dark = false, id = "hq" }: { dark?: boolean; id?: string }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [deb, setDeb] = useState("");
  const [touched, setTouched] = useState(false);
  const idx = useSearchIndex(touched);
  const { get, url } = useMedia();
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = setTimeout(() => setDeb(q), 150); return () => clearTimeout(t); }, [q]);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const hits = useMemo(() => (idx && deb.trim().length > 1 ? searchHits(idx, deb) : []), [idx, deb]);
  const cats = useMemo(() => {
    const w = norm(deb.trim());
    if (w.length < 2) return [];
    return techCats.flatMap((c) => c.subs.filter((s) => matchQuery(s.n, w) && subCount(c.id, s.n)).map((s) => ({ c, s }))).slice(0, 4);
  }, [deb]);
  // the placeholder must always fit: the longest one that fits the field's current width
  const inp = useRef<HTMLInputElement>(null);
  const t = useT();
  const [ph, setPh] = useState("Пошук товарів");
  useEffect(() => {
    const el = inp.current; if (!el) return;
    const opts = ["Що шукаєте? Наприклад, обігрівач або генератор", "Наприклад, обігрівач або генератор", "Обігрівач, генератор, дриль…", "Пошук товарів"];
    const fit = () => {
      const cs = getComputedStyle(el); const c = document.createElement("canvas").getContext("2d"); if (!c) return;
      c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4;
      setPh(opts.find((o) => c.measureText(o).width <= room) ?? opts[opts.length - 1]);
    };
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);
  const go = () => { if (q.trim()) { setOpen(false); router.push(`/search?q=${encodeURIComponent(q.trim())}`); } };

  return (
    <div ref={box} className="relative flex-1">
      <form onSubmit={(e) => { e.preventDefault(); go(); }} className="flex rounded-2xl transition-shadow focus-within:shadow-[0_0_0_3px_rgba(124,149,255,.55)]" role="search">
        <label htmlFor={id} className="sr-only"><T>Пошук товарів</T></label>
        <div className={`flex h-12 flex-1 items-center rounded-l-2xl pl-4 ${dark ? "bg-white text-ink" : "bg-white text-ink shadow-[inset_0_0_0_1px_var(--color-rule)]"}`}>
          <Ico d={I.search} className="h-5 w-5 flex-none text-mist" />
          <input ref={inp} id={id} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => { setOpen(true); setTouched(true); }} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            placeholder={t(ph)} autoComplete="off" role="combobox" aria-expanded={open && !!(hits.length || cats.length)} aria-controls={`${id}-list`}
            className="h-full min-w-0 flex-1 bg-transparent px-3 text-[15px] outline-none placeholder:text-mist" />
          {q && <button type="button" onClick={() => { setQ(""); setOpen(false); }} aria-label="Очистити" className="mr-2 grid h-8 w-8 place-items-center rounded-full text-mist hover:bg-paper hover:text-ink"><Ico d={I.close} className="h-4 w-4" /></button>}
        </div>
        <button className="h-12 rounded-r-2xl bg-temper px-6 text-[15px] font-semibold text-white hover:bg-temper-deep"><T>Знайти</T></button>
      </form>

      {open && deb.trim().length > 1 && (
        <div id={`${id}-list`} className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[70vh] overflow-y-auto rounded-2xl bg-card p-3 text-ink shadow-[0_24px_60px_-12px_rgba(14,17,22,.4)] ring-1 ring-rule">
          {cats.length > 0 && (
            <>
              <div className="px-2 pb-2 text-[12.5px] font-semibold uppercase tracking-[.04em] text-graphite"><T>Категорії</T></div>
              <div className="mb-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {cats.map(({ c, s }) => (
                  <Link key={c.id + s.n} href={techHref(c.id, s.n)} onClick={() => setOpen(false)} className="flex flex-col items-center rounded-xl p-2 text-center hover:bg-paper">
                    {s.img ? <img src={techImg(s.img)} alt="" className="h-12 max-w-full object-contain" /> : <DirIcon id={c.id} className="h-10 w-10 text-temper/70" />}
                    <span className="mt-1 text-[13px] font-semibold leading-tight">{s.n}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
          <div className="px-2 pb-1 text-[12.5px] font-semibold uppercase tracking-[.04em] text-graphite">Товари{hits.length ? ` · ${hits.length}` : ""}</div>
          {!idx ? <p className="px-2 py-3 text-[14px] text-graphite"><T>Завантажуємо каталог…</T></p> : !hits.length ? (
            <p className="px-2 py-3 text-[14px] text-graphite">Нічого не знайшли за «{deb}». Спробуйте іншу назву.</p>
          ) : (
            <ul>
              {hits.slice(0, 7).map((h) => {
                const md = get(h[0]);
                return (
                  <li key={h[0]}>
                    <Link href={itemHref(h[1], { c: h[0], n: h[2] })} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl p-2 hover:bg-paper">
                      <span className="grid h-14 w-14 flex-none place-items-center overflow-hidden rounded-lg bg-white shadow-[inset_0_0_0_1px_var(--color-rule-soft)]">
                        {md ? <img src={url(md.i[0])} alt="" className="h-full w-full object-contain p-1" /> : <DirIcon id={h[1]} className="h-7 w-7 text-temper/60" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-[14px] font-semibold leading-snug">{h[2]}</span>
                        <span className="mt-0.5 flex items-center gap-2 text-[12px] text-mist">
                          <span className={`rounded px-1.5 font-semibold ${h[6] ? "bg-[#E8F7EE] text-leaf" : "bg-warn-soft text-warn"}`}>{h[6] ? "В наявності" : "Під замовлення"}</span>
                          <span className="tnum">код {h[0]}</span>
                        </span>
                      </span>
                      <span className="tnum flex-none text-right">
                        {h[5] > 0 && <span className="block text-[12px] text-mist line-through">{fmt(h[5])} грн</span>}
                        <span className={`block text-[15px] font-semibold ${h[5] ? "text-temper" : ""}`}>{h[4] ? `${fmt(h[4])} грн` : "за запитом"}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {hits.length > 7 && <button onClick={go} className="mt-2 w-full rounded-xl bg-paper py-3 text-[14.5px] font-semibold text-temper hover:bg-rule-soft">Показати всі {hits.length} результатів</button>}
        </div>
      )}
    </div>
  );
}
