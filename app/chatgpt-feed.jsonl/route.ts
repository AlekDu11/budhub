import { readFile } from "node:fs/promises";
import path from "node:path";
import { ownDescFeed } from "@/lib/server/ownDesc";
import { techCats } from "@/lib/tech";
import { catItems, media, descs } from "@/lib/serverData";
import { describe, itemHref } from "@/lib/seo";

/**
 * Product feed for ChatGPT shopping (OpenAI product feed spec, JSON Lines): the same products as merchant.xml.
 * Given to OpenAI in Business Hub as a hosted URL: https://www.diyatorg.com/chatgpt-feed.jsonl
 */
export const revalidate = 3600;
const SITE = "https://www.diyatorg.com";
const abs = (u: string) => (u.startsWith("http") ? u : SITE + u);
const NO_SHOPPING_NAME = /(мисливськ|тактичн|метальн)[а-яіїєґ]*\s+ніж|ніж\s+(мисливськ|тактичн|метальн)|мачете|кинджал|вітамін|омега/i;
const NO_SHOPPING = new Set(["Мотоцикли", "Квадроцикли", "Скутери", "Електроскутери", "Електротрицикли", "Електроквадроцикли", "Електромотоцикли"]);
const money = (n: number) => `${Number(n).toFixed(2)} UAH`;

export async function GET() {
  const md = (await media()) ?? {};
  const small = new Set<string>(JSON.parse(await readFile(path.join(process.cwd(), "public", "data", "small-img.json"), "utf8").catch(() => "[]")));
  const ds = { ...((await descs()) ?? {}), ...(await ownDescFeed()) };
  const out: string[] = [];
  for (const cat of techCats) {
    for (const it of (await catItems(cat.id)) ?? []) {
      const raw = md[String(it.c)];
      const imgs: string[] = raw?.i?.filter((u: string) => !small.has(u)) ?? [];
      if (!it.p || !imgs.length || NO_SHOPPING.has(it.s) || NO_SHOPPING_NAME.test(it.n)) continue;
      const seo = describe(it, cat.name, cat.id);
      const text = (ds[String(it.c)] || `${seo.lead} ${seo.extra ?? ""}`).replace(/\s+/g, " ").trim().slice(0, 4900);
      const sale = it.sp && it.sp < it.p ? it.sp : 0;
      const row: Record<string, unknown> = {
        item_id: String(it.c),
        title: seo.name.slice(0, 150),
        description: text,
        url: SITE + itemHref(cat.id, it),
        brand: it.b || "Без бренду",
        seller_name: "DIYA TORG",
        seller_url: SITE,
        image_url: abs(imgs[0]),
        availability: it.q > 0 ? "in_stock" : "out_of_stock",
        price: money(it.p),
        target_countries: ["UA"],
        condition: "new",
        product_category: `${cat.name} > ${it.s}`,
        accepts_returns: true,
        return_deadline_in_days: 14,
        return_policy: `${SITE}/returns`,
      };
      if (imgs.length > 1) row.additional_image_urls = imgs.slice(1, 6).map(abs);
      if (sale) row.sale_price = money(sale);
      out.push(JSON.stringify(row));
    }
  }
  return new Response(out.join("\n") + "\n", { headers: { "content-type": "application/jsonl; charset=utf-8", "cache-control": "public, s-maxage=3600" } });
}
