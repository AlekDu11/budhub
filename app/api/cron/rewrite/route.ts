// Rewrites supplier product descriptions into our own text with Gemini (GEMINI_API_KEY), a few products per run.
// Vercel Cron calls it every 3 minutes (see vercel.json); it stops by itself when everything is rewritten
// or when the daily free limit of the key is used up, and goes on with the next run.
// ?status=1 shows progress. Hits, promo and new products go first.
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { catItems, descs, specDescs } from "@/lib/serverData";
import { readCatalogText } from "@/lib/server/catalogStore";
import { handledCodes, saveDesc, failDesc, reject, descStats, descSample, overlap, retryFailed, takenText, exportDescs } from "@/lib/server/ownDesc";
import { itemHref } from "@/lib/seo";
import { guard } from "@/lib/server/staff";
import { techCats } from "@/lib/tech";
import { db } from "@/lib/server/db";
import { notifyAbandoned } from "@/lib/server/cartDrafts";
import { exportReviewCodes } from "@/lib/server/reviews";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const PER_CALL = 12; // products per Gemini request: the free key is limited by requests a day, so more products per request
const CALLS = 2; // requests per run: 2 every 3 minutes stays under the free per-minute and per-day limits
const GAP_MS = 100 * 1000;
const MODELS = (process.env.GEMINI_REWRITE_MODEL || "gemini-flash-lite-latest,gemini-flash-latest,gemini-2.5-flash-lite,gemini-2.5-flash,gemini-2.0-flash,gemini-2.0-flash-lite").split(",").map((s) => s.trim()).filter(Boolean);

type Row = { c: number; d: string; n: string; b: string; s: string; text: string; short?: boolean };

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    if (url.searchParams.get("status") === "1") return NextResponse.json({ ok: true, ...(await progress()) });
    if (url.searchParams.get("retry") === "1") {
      if (!(await guard(true))) return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
      return NextResponse.json({ ok: true, reset: await retryFailed() });
    }
    if (url.searchParams.get("resume") === "1") {
      if (!(await guard(true))) return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
      const q = await db();
      await q`delete from settings where key in ('rewrite_pause', 'rewrite_at')`;
      return await run();
    }
    if (url.searchParams.get("sample") === "1") {
      const src = (await descs()) ?? {};
      const rows = (await descSample(Number(url.searchParams.get("n")) || 6)).map((r) => ({ ...r, orig: src[String(r.code)] ?? "", overlap: overlap(src[String(r.code)] ?? "", r.text || r.draft) }));
      return NextResponse.json({ ok: true, rows });
    }
    // every hour (vercel.json): tell managers about carts left with a phone 30+ minutes ago; nothing else
    if (url.searchParams.get("carts") === "1") return NextResponse.json({ ok: true, carts: await notifyAbandoned().catch(() => "error") });
    await notifyAbandoned().catch(() => {});
    if (url.searchParams.get("export") === "1" && !(await guard(true))) return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
    return await run(url.searchParams.get("export") === "1");
  } catch (e) {
    return NextResponse.json({ ok: false, error: String((e as Error)?.message || e).slice(0, 300) }, { status: 500 });
  }
}

async function progress() {
  const all = Object.keys((await descs()) ?? {}).length + Object.keys((await specDescs()) ?? {}).length;
  return { total: all, ...(await descStats()) };
}

/** Products that still have only the supplier text, best sellers first. */
async function queue(): Promise<Row[]> {
  const src = (await descs()) ?? {};
  const spec = (await specDescs()) ?? {};
  const done = await handledCodes();
  const first = new Set<number>();
  for (const f of ["hits", "promo", "new"]) {
    try { for (const x of JSON.parse((await readCatalogText(f)) ?? "[]") as { c: number }[]) first.add(x.c); } catch { /* list missing */ }
  }
  const rows: (Row & { p: number })[] = [];
  for (const cat of techCats) {
    for (const it of (await catItems(cat.id)) ?? []) {
      const text = src[String(it.c)] ?? spec[String(it.c)];
      if (!text || done.has(it.c)) continue;
      rows.push({ c: it.c, d: cat.id, n: it.n, b: it.b, s: it.s, text, p: it.p, short: !src[String(it.c)] });
    }
  }
  return rows.sort((a, b) => Number(first.has(b.c)) - Number(first.has(a.c)) || b.p - a.p);
}

const PROMPT = `Ти редактор інтернет-магазину. Перепиши опис кожного товару українською мовою своїми словами, щоб текст був унікальним і не збігався з оригіналом.
Правила:
- Збережи всі факти з оригіналу: призначення, характеристики, цифри, матеріали, комплектацію, функції захисту. Нічого не вигадуй і не додавай фактів, яких немає в оригіналі.
- Зміни будову тексту: інший порядок, інші речення, інші слова. Не копіюй фрази з оригіналу довше за три слова, крім назв, моделей і цифр.
- Пиши просто й корисно для покупця: для чого товар, чим зручний, кому підійде.
- Не пиши про доставку, ціну, знижки, гарантію магазину, наявність і не закликай купити.
- Формат: звичайний текст, 2–4 короткі абзаци, розділені порожнім рядком. Якщо в оригіналі є перелік (особливості, комплектація), подай його рядками, що починаються з «• ». Пункти переліку теж переформулюй своїми словами (цифри, назви і терміни залиш), пиши їх звичайним регістром, не ВЕЛИКИМИ літерами.
- Без загальних фраз без змісту («стильний», «надійний», «сучасний»), якщо їх не підтверджує факт з оригіналу.
- Обсяг приблизно як в оригіналі, але не довше 1500 символів.
- Пиши тільки українською, без російських слів.
- Пиши як жива людина, а не як ШІ: короткі речення різної довжини, конкретика замість похвали. Не став довге тире «—» між частинами речення: замість нього крапка, кома або двокрапка (не більше одного тире на опис).
- Без штампів: «відіграє ключову/важливу роль», «варто зазначити», «важливо розуміти», «у сучасному світі», «новий рівень», «справжній прорив», «відкриває нові можливості», «ідеальне рішення», «незамінний помічник», «не просто X, а Y».
- Якщо в запиті кілька схожих товарів (наприклад, одна модель різних кольорів), опис кожного має бути інакшим: інший початок, інший порядок і інші формулювання; згадай колір чи відмінність саме цього товару.
- Якщо оригінал короткий (одне речення або лише характеристики), напиши 2–3 короткі абзаци до 700 символів: що це за товар, для чого він і кому підійде, і його характеристики. Бери тільки факти з оригіналу й назви. Не додавай жодних цифр, розмірів, потужностей, матеріалів чи функцій, яких там немає; якщо даних мало, текст має бути коротким, а не вигаданим.
Відповідь — JSON-масив об'єктів {"c": код товару, "t": новий опис}.`;

let busy = "";
/** Models that answered «limit» during this run. */
const spent = new Set<string>();

async function gemini(key: string, batch: Row[]): Promise<{ model: string; out: Map<number, string> } | "limit" | "busy"> {
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: PROMPT }] },
    contents: [{ role: "user", parts: [{ text: JSON.stringify(batch.map((r) => ({ c: r.c, назва: r.n, бренд: r.b, розділ: r.s, оригінал: r.text.slice(0, 4000) }))) }] }],
    generationConfig: {
      temperature: 0.8,
      responseMimeType: "application/json",
      responseSchema: { type: "ARRAY", items: { type: "OBJECT", properties: { c: { type: "INTEGER" }, t: { type: "STRING" } }, required: ["c", "t"] } },
    },
  });
  // each model has its own free daily limit: when one is used up, go on with the next
  let limited = 0;
  for (const model of MODELS) {
    if (spent.has(model)) { limited++; continue; }
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key }, body,
    });
    if (r.status === 429) { spent.add(model); limited++; continue; }
    // model name not available for this key, or Google is overloaded right now — try the next model
    if (!r.ok) { busy += `${model} ${r.status}: ${(await r.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 160)}; `; continue; }
    const j = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const txt = j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "[]";
    const out = new Map<number, string>();
    try { for (const x of JSON.parse(txt) as { c: number; t: string }[]) if (x && typeof x.t === "string") out.set(Number(x.c), x.t.trim()); } catch { /* broken JSON: all fail */ }
    return { model, out };
  }
  return limited ? "limit" : "busy";
}

async function run(forceExport = false) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ ok: false, error: "no-gemini-key" }, { status: 503 });

  // one run at a time, however it was started
  const q = await db();
  const last = (await q`select value from settings where key = 'rewrite_at'`) as { value: string }[];
  if (last[0] && Date.now() - Number(last[0].value) < GAP_MS) return NextResponse.json({ ok: true, skipped: true });
  // the daily free limit is used up: wait an hour instead of knocking every 3 minutes
  const pause = (await q`select value from settings where key = 'rewrite_pause'`) as { value: string }[];
  if (pause[0] && Date.now() < Number(pause[0].value)) return NextResponse.json({ ok: true, paused: true });
  await q`insert into settings (key, value) values ('rewrite_at', ${String(Date.now())}) on conflict (key) do update set value = excluded.value`;

  const todo = await queue();
  if (!todo.length) {
    // nothing to rewrite: still make sure the description files exist (first run after this change, or ?export=1)
    const exp = forceExport || !(await readCatalogText("own-desc-tools").catch(() => null));
    if (exp) await exportReviewCodes().catch(() => {});
    return NextResponse.json({ ok: true, finished: true, exported: exp ? await exportDescs().catch(() => -1) : 0, ...(await progress()) });
  }

  let saved = 0, failed = 0, limit = false;
  spent.clear(); busy = "";
  const reasons: Record<string, number> = {};
  for (let i = 0; i < CALLS && i * PER_CALL < todo.length; i++) {
    const batch = todo.slice(i * PER_CALL, (i + 1) * PER_CALL);
    const res = await gemini(key, batch);
    if (res === "limit") {
      limit = true;
      await q`insert into settings (key, value) values ('rewrite_pause', ${String(Date.now() + 3600e3)}) on conflict (key) do update set value = excluded.value`;
      break;
    }
    if (res === "busy") return NextResponse.json({ ok: true, saved, busy }); // Google is overloaded: the next run continues
    for (const r of batch) {
      const t = res.out.get(r.c) ?? "";
      const why = !t ? "missing" : reject(`${r.text}\n${r.n}`, t) || ((await takenText(r.c, t)) ? "duplicate" : "");
      if (why) { failed++; reasons[why] = (reasons[why] ?? 0) + 1; await failDesc(r.c, t, why); continue; }
      await saveDesc(r.c, t, res.model);
      saved++;
      revalidatePath(itemHref(r.d, { c: r.c, n: r.n }));
    }
  }
  // product pages read descriptions from files: refresh them when anything new was written
  const exported = saved ? await exportDescs().catch(() => -1) : 0;
  return NextResponse.json({ ok: true, saved, failed, reasons, limit, exported, left: todo.length - saved, next: todo[saved + failed]?.n ?? "" });
}
