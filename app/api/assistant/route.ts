import { readFile } from "node:fs/promises";
import path from "node:path";
import { techCat, isTechId } from "@/lib/tech";

/**
 * Personal assistant: finds candidate products in our catalog and lets Gemini answer the shopper.
 * Uses Gemini (GEMINI_API_KEY) or Groq (GROQ_API_KEY), whichever is set. The model only sees products we pass in, so prices and stock always come from our own data.
 * POST {messages: [{me?: boolean, text: string}]} → {text, codes: number[]}
 */
export const runtime = "nodejs";

type Hit = [number, string, string, string, number, number, number]; // code, section, name, sub, price, sale, in stock
let idx: Promise<Hit[]> | null = null;
const index = () => (idx ??= readFile(path.join(process.cwd(), "public", "data", "search.json"), "utf8").then(JSON.parse));

/** Russian words shoppers use on /ru, turned into the stems our (Ukrainian) product names have. */
const RU_WORDS: [RegExp, string][] = [
  [/обогрев/g, "обігрів"], [/пушк/g, "гармат"], [/косилк/g, "косарк"], [/триммер/g, "тример"], [/опрыск/g, "обприск"],
  [/пылесос/g, "пилосос"], [/стиральн/g, "пральн"], [/лестниц/g, "драбин"], [/стремянк/g, "стрем'янк"], [/дрел/g, "дрил"],
  [/сварочн/g, "зварюв"], [/мойк/g, "мийк"], [/компрессор/g, "компресор"], [/снегоубор/g, "снігоприбир"], [/гирлянд/g, "гірлянд"],
  [/елк/g, "ялинк"], [/пила/g, "пила"], [/цепн/g, "ланцюгов"], [/плит/g, "плит"], [/чайник/g, "чайник"], [/утюг/g, "праск"],
  [/кастрюл/g, "каструл"], [/сковород/g, "сковорід"], [/фонар/g, "ліхтар"], [/палатк/g, "намет"], [/шин/g, "шин"],
];
// і/и, ї/и, є/е and ы/и are compared as one letter, so «стабилизатор» finds «стабілізатор»
const fold = (s: string) => s.replace(/[іїы]/g, "и").replace(/[єэ]/g, "е").replace(/ґ/g, "г");
const norm = (s: string) => fold(RU_WORDS.reduce((t, [re, to]) => t.replace(re, to), s.toLowerCase().replace(/[’'`ʼ]/g, "").replace(/ё/g, "е")));
const STOP = new Set(["мне", "нужен", "нужна", "нужно", "какой", "какая", "посоветуй", "посоветуйте", "подберите", "подобрать", "можно", "есть", "для", "який", "яка", "яке", "які", "мені", "потрібен", "потрібна", "потрібно", "треба", "хочу", "можна", "порадь", "порадьте", "підберіть", "підібрати", "щоб", "або", "дуже", "буде", "есть", "есть", "що", "як", "до", "від", "грн", "гривень", "тис"]);

const STOP_F = new Set([...STOP].map(fold));

/** Products whose names share the most word stems with the question (in-stock first), with an optional «до N грн» price cap. */
async function candidates(q: string) {
  const all = await index();
  const t = norm(q);
  const stems = [...new Set((t.match(/[a-zа-яіїєґ0-9]{3,}/g) ?? []).filter((w) => !STOP.has(w) && !STOP_F.has(w)).map((w) => (/\d/.test(w) ? w : w.slice(0, Math.max(4, Math.min(6, w.length - 2))))))];
  const cap = t.match(/до\s*(\d[\d\s]*)\s*(тис|k|к)?/);
  const max = cap ? Number(cap[1].replace(/\s/g, "")) * (cap[2] ? 1000 : 1) : 0;
  if (!stems.length) return [];
  const scored: [number, Hit][] = [];
  for (const h of all) {
    const name = norm(`${h[2]} ${h[3]}`);
    let s = 0;
    for (const w of stems) if (name.includes(w)) s += /\d/.test(w) ? 0.5 : 1;
    if (!s) continue;
    if (max && (!h[4] || h[4] > max)) continue;
    scored.push([s + (h[6] ? 0.3 : 0), h]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, 30).map(([, h]) => h);
}

const SYSTEM = `Ти — особистий помічник інтернет-магазину DIYA TORG (diyatorg.com), Україна. Відповідай українською, коротко й дружньо (2–5 речень), без markdown-заголовків.
Магазин продає техніку, інструмент, товари для дому, саду, будматеріали: понад 16 000 товарів. Ціни на сайті оновлюються щодня. Підприємцям і оптовим покупцям менеджер дає індивідуальні оптові ціни після реєстрації (кнопка «Оптові ціни»). Доставка по Україні Новою Поштою.
Правила:
- Радь лише товари зі списку «Товари з каталогу» нижче. Ніколи не вигадуй товари, ціни, наявність чи характеристики, яких там немає.
- Якщо підходящих товарів у списку немає — так і скажи і запропонуй уточнити запит або залишити заявку менеджеру.
- Умови оплати, терміни й вартість доставки, гарантії, повернення, адреси й графік роботи — ще уточнюються: не називай конкретних цифр, порадь натиснути «Замовити дзвінок», менеджер підкаже.
- Товар із ціною 0 — «ціна за запитом»: порадь натиснути «Уточнити ціну».
- Не обговорюй теми, не пов'язані з покупками в магазині.
Поверни JSON: {"text": "відповідь покупцю", "codes": [коди 0–5 товарів, які варто показати, у порядку рекомендації]}.`;

/** Groq retires models from time to time, so pick the best chat model the key can see (cached per server instance). */
let groqModel: Promise<string> | null = null;
function pickGroqModel(key: string) {
  return (groqModel ??= fetch("https://api.groq.com/openai/v1/models", { headers: { authorization: `Bearer ${key}` } })
    .then((r) => r.json())
    .then((j: { data?: { id: string }[] }) => {
      const ids = (j.data ?? []).map((m) => m.id).filter((id) => !/whisper|guard|tts|playai|orpheus|compound|prompt/i.test(id));
      const pref = [/gpt-oss-120b/, /llama-4-maverick/, /kimi-k2/, /qwen3-32b/, /llama-4-scout/, /70b/, /gpt-oss-20b/];
      for (const re of pref) { const m = ids.find((id) => re.test(id)); if (m) return m; }
      return ids[0] ?? "llama-3.1-8b-instant";
    })
    .catch(() => { groqModel = null; return "llama-3.1-8b-instant"; }));
}

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), xs = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  xs.push(now); hits.set(ip, xs);
  return xs.length > 12;
}

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY, groq = process.env.GROQ_API_KEY;
  if (!key && !groq) return Response.json({ error: "no-key" }, { status: 503 });
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0] ?? "?")) return Response.json({ text: "Забагато запитань за хвилину — зачекайте трохи, будь ласка.", codes: [] });
  let body: { messages?: { me?: boolean; text?: string }[]; lang?: string };
  try { body = await req.json(); } catch { return Response.json({ error: "bad" }, { status: 400 }); }
  const msgs = (body.messages ?? []).filter((m) => typeof m.text === "string" && m.text.trim()).slice(-8).map((m) => ({ me: !!m.me, text: m.text!.slice(0, 600) }));
  const users = msgs.filter((m) => m.me);
  if (!users.length) return Response.json({ error: "empty" }, { status: 400 });

  const found = await candidates(users.slice(-2).map((m) => m.text).join(" "));
  const list = found.length
    ? found.map((h) => `${h[0]} | ${h[2]} | ${isTechId(h[1]) ? techCat(h[1]).name : h[1]} / ${h[3]} | ${h[4] ? `${h[4]} грн${h[5] ? " (акція)" : ""}` : "ціна за запитом"} | ${h[6] ? "в наявності" : "під замовлення"}`).join("\n")
    : "(за цим запитом нічого не знайдено)";

  // on the Russian pages the shopper gets the answer in Russian (the rules stay the same)
  const ruNote = body.lang === "ru" ? "\n\nПокупець на російській версії сайту: відповідай російською мовою (поле text), назви товарів можна лишати як у каталозі." : "";
  const sys = `${SYSTEM}${ruNote}\n\nТовари з каталогу (код | назва | розділ / підкатегорія | ціна | наявність):\n${list}`;
  let raw = "", why = "";
  if (key) {
    const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sys }] },
        contents: msgs.map((m) => ({ role: m.me ? "user" : "model", parts: [{ text: m.text }] })),
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 700,
          responseMimeType: "application/json",
          responseSchema: { type: "OBJECT", properties: { text: { type: "STRING" }, codes: { type: "ARRAY", items: { type: "INTEGER" } } }, required: ["text"] },
        },
      }),
    }).catch(() => null);
    if (!r?.ok) why += `gemini ${r?.status ?? 0}: ${(await r?.text().catch(() => ""))?.slice(0, 200)} `;
    if (r?.ok) { const j = await r.json().catch(() => null); raw = j?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? ""; }
  }
  if (!raw && groq) {
    // Groq: OpenAI-compatible API, free tier
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${groq}` },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || (await pickGroqModel(groq)),
        temperature: 0.4,
        max_tokens: 700,
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: sys }, ...msgs.map((m) => ({ role: m.me ? "user" : "assistant", content: m.text }))],
      }),
    }).catch(() => null);
    if (!r?.ok) why += `groq ${r?.status ?? 0}: ${(await r?.text().catch(() => ""))?.slice(0, 300)}`;
    if (r?.ok) { const j = await r.json().catch(() => null); raw = j?.choices?.[0]?.message?.content ?? ""; }
  }
  if (!raw) { console.error("assistant", why); return Response.json({ error: "model", why: why.replace(/gsk_\w+/g, "***") }, { status: 502 }); }
  let out: { text?: string; codes?: number[] } = {};
  try { out = JSON.parse(raw); } catch { out = { text: raw }; }
  const ok = new Set(found.map((h) => h[0]));
  return Response.json({ text: (out.text || (body.lang === "ru" ? "Извините, не понял вопрос. Попробуйте сформулировать иначе." : "Вибачте, не зрозумів питання. Спробуйте сформулювати інакше.")).slice(0, 1500), codes: (out.codes ?? []).filter((c) => ok.has(c)).slice(0, 5) });
}
