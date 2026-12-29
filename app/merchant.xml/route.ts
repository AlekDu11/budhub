import { readFile } from "node:fs/promises";
import path from "node:path";
import { ownDescFeed } from "@/lib/server/ownDesc";
import { techCats } from "@/lib/tech";
import { catItems, media, descs } from "@/lib/serverData";
import { describe, itemHref } from "@/lib/seo";

/**
 * Product feed for Google Merchant Center (RSS 2.0 with g: fields): every product that has a price and a photo.
 * Rebuilt with each deploy, so it follows the daily price import. URL: https://www.diyatorg.com/merchant.xml
 */
export const revalidate = 3600;
const SITE = "https://www.diyatorg.com";
const x = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
const abs = (u: string) => (u.startsWith("http") ? u : SITE + u);
/** Google Shopping does not allow motor vehicles (Merchant Center rejected them as «Транспортні засоби»), so they stay on the site only. */
/** Google Shopping rules: hunting/combat knives are "dangerous knives"; items whose name only looks like a supplement
 * («Вітамін», «Омега» series of lunch boxes and containers) are flagged as "unapproved supplements". Kept on the site, left out of the feed. */
const NO_SHOPPING_NAME = /(мисливськ|тактичн|метальн)[а-яіїєґ]*\s+ніж|ніж\s+(мисливськ|тактичн|метальн)|мачете|кинджал|вітамін|омега/i;
const NO_SHOPPING = new Set(["Мотоцикли", "Квадроцикли", "Скутери", "Електроскутери", "Електротрицикли", "Електроквадроцикли", "Електромотоцикли"]);

export async function GET() {
  const md = (await media()) ?? {};
  // Google drops photos under 500×500 from 31.01.2027 (list made by scanning our images)
  const small = new Set<string>(JSON.parse(await readFile(path.join(process.cwd(), "public", "data", "small-img.json"), "utf8").catch(() => "[]")));
  const ds = { ...((await descs()) ?? {}), ...(await ownDescFeed()) };
  const out: string[] = [];
  for (const cat of techCats) {
    for (const it of (await catItems(cat.id)) ?? []) {
      const raw = md[String(it.c)];
      const m = raw ? { ...raw, i: raw.i.filter((u: string) => !small.has(u)) } : raw;
      if (!it.p || !m?.i?.length || NO_SHOPPING.has(it.s) || NO_SHOPPING_NAME.test(it.n)) continue;
      const seo = describe(it, cat.name, cat.id);
      const text = (ds[String(it.c)] || `${seo.lead} ${seo.extra ?? ""}`).replace(/\s+/g, " ").trim().slice(0, 4900);
      const price = it.sp && it.sp < it.p ? it.sp : 0;
      out.push(`<item>
<g:id>${it.c}</g:id>
<g:title>${x(seo.name.slice(0, 150))}</g:title>
<g:description>${x(text)}</g:description>
<g:link>${SITE}${itemHref(cat.id, it)}</g:link>
<g:image_link>${x(abs(m.i[0]))}</g:image_link>
${m.i.slice(1, 6).map((u: string) => `<g:additional_image_link>${x(abs(u))}</g:additional_image_link>`).join("\n")}
<g:availability>${it.q > 0 ? "in_stock" : "out_of_stock"}</g:availability>
<g:price>${it.p} UAH</g:price>
${price ? `<g:sale_price>${price} UAH</g:sale_price>` : ""}
<g:brand>${x(it.b || "Без бренду")}</g:brand>
<g:condition>new</g:condition>
<g:identifier_exists>no</g:identifier_exists>
<g:product_type>${x(`${cat.name} > ${it.s}`)}</g:product_type>
</item>`);
    }
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>DIYA TORG</title>
<link>${SITE}</link>
<description>Товари інтернет-магазину DIYA TORG</description>
${out.join("\n")}
</channel>
</rss>`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, s-maxage=3600" } });
}
