// Translates product names and our Ukrainian descriptions into Russian for the /ru version (Gemini, GEMINI_API_KEY),
// best sellers first, a hundred products per hourly run. Nothing is invented: numbers and model names must survive.
import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { guard } from "@/lib/server/staff";
import { catItems } from "@/lib/serverData";
import { techCats } from "@/lib/tech";
import { searchTitle } from "@/lib/title";
import { ownDescFeed } from "@/lib/server/ownDesc";
import { exportRu, failRu, ruDone, ruStats, saveRu } from "@/lib/server/ruTr";
import { readCatalogText } from "@/lib/server/catalogStore";

export const maxDuration = 300;
const PER_CALL = 25;
const CALLS = 4;
const MODELS = (process.env.GEMINI_REWRITE_MODEL || "gemini-flash-lite-latest,gemini-flash-latest,gemini-3.5-flash-lite,gemini-3.5-flash").split(",").map((s) => s.trim()).filter(Boolean);
type Row = { c: number; name: string; text: string; p: number };

const PROMPT = `Переведи названия и описания товаров интернет-магазина с украинского на русский язык.
Правила:
- Переводи точно, ничего не добавляй и не убирай: все факты, цифры, единицы, модели и бренды остаются как в оригинале.
- Названия моделей, артикулы и бренды (Forte, FG4050i, МД-81) не переводи и не меняй.
- Единицы: «к.с.» → «л.с.»; «кВт», «Вт», «мм», «л», «кг» без изменений.
- Пиши естественно, как русскоязычный продавец, без украинизмов.
- Сохраняй абзацы и строки-перечисления, начинающиеся с «• ».
Ответ — JSON-массив объектов {"c": код товара, "n": название по-русски, "t": описание по-русски (пустая строка, если описания нет)}.`;

const NUM = /\d+(?:[.,]\d+)?/g;
const UA_ONLY = /[іїєґІЇЄҐ]/;
/** Reasons to reject a translation: Ukrainian letters left, or a number of the original missing. */
function reject(src: string, out: string) {
  if (!out.trim()) return "missing";
  if (UA_ONLY.test(out)) return "ukrainian";
  const got = new Set(out.match(NUM) ?? []);
  for (const n of new Set(src.match(NUM) ?? [])) if (!got.has(n) && !got.has(n.replace(",", ".")) && !got.has(n.replace(".", ","))) return "numbers";
  return "";
}

async function queue(): Promise<Row[]> {
  const own = await ownDescFeed();
  const done = await ruDone();
  const first = new Set<number>();
  for (const f of ["hits", "promo", "new"]) { try { for (const x of JSON.parse((await readCatalogText(f)) ?? "[]") as { c: number }[]) first.add(x.c); } catch { /* list missing */ } }
  const rows: Row[] = [];
  for (const cat of techCats) for (const it of (await catItems(cat.id)) ?? []) {
    if (done.has(it.c)) continue;
    rows.push({ c: it.c, name: searchTitle(it.n, it.b), text: own[String(it.c)] ?? "", p: it.p });
  }
  return rows.sort((a, b) => Number(first.has(b.c)) - Number(first.has(a.c)) || b.p - a.p);
}

async function gemini(key: string, batch: Row[]) {
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: PROMPT }] },
    contents: [{ role: "user", parts: [{ text: JSON.stringify(batch.map((r) => ({ c: r.c, n: r.name, t: r.text.slice(0, 3000) }))) }] }],
    generationConfig: { temperature: 0.2, responseMimeType: "application/json", responseSchema: { type: "ARRAY", items: { type: "OBJECT", properties: { c: { type: "INTEGER" }, n: { type: "STRING" }, t: { type: "STRING" } }, required: ["c", "n", "t"] } } },
  });
  for (const model of MODELS) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key }, body });
    if (!r.ok) continue; // over the daily limit or busy: the next model
    const j = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const txt = j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "[]";
    const out = new Map<number, { n: string; t: string }>();
    try { for (const x of JSON.parse(txt) as { c: number; n: string; t: string }[]) out.set(Number(x.c), { n: String(x.n ?? "").trim(), t: String(x.t ?? "").trim() }); } catch { /* broken JSON: all fail */ }
    return { model, out };
  }
  return null;
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    if (url.searchParams.get("status") === "1") return NextResponse.json({ ok: true, ...(await ruStats()) });
    if (url.searchParams.get("export") === "1") {
      if (!(await guard(true))) return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
      return NextResponse.json({ ok: true, exported: await exportRu() });
    }
    const key = process.env.GEMINI_API_KEY;
    if (!key) return NextResponse.json({ ok: false, error: "no-gemini-key" }, { status: 503 });
    // one run at a time, however it was started
    const q = await db();
    const last = (await q`select value from settings where key = 'translate_at'`) as { value: string }[];
    if (last[0] && Date.now() - Number(last[0].value) < 5 * 60e3) return NextResponse.json({ ok: true, skipped: true });
    await q`insert into settings (key, value) values ('translate_at', ${String(Date.now())}) on conflict (key) do update set value = excluded.value`;

    const todo = await queue();
    if (!todo.length) return NextResponse.json({ ok: true, finished: true, ...(await ruStats()) });
    let saved = 0, failed = 0;
    for (let i = 0; i < CALLS && i * PER_CALL < todo.length; i++) {
      const batch = todo.slice(i * PER_CALL, (i + 1) * PER_CALL);
      const res = await gemini(key, batch);
      if (!res) break;
      for (const r of batch) {
        const o = res.out.get(r.c);
        const why = !o ? "missing" : reject(r.name, o.n) || (r.text ? reject(r.text, o.t) : "");
        if (why) { failed++; await failRu(r.c, why); continue; }
        await saveRu(r.c, o!.n, r.text ? o!.t : "", res.model);
        saved++;
      }
    }
    const exported = saved ? await exportRu().catch(() => -1) : 0;
    return NextResponse.json({ ok: true, saved, failed, exported, left: todo.length - saved });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String((e as Error)?.message || e).slice(0, 300) }, { status: 500 });
  }
}
