import { techCats, techHref } from "@/lib/tech";
import { catItems } from "@/lib/serverData";
import { COMPANY, hasPhone, phoneText } from "@/lib/company";

/** A plain summary of the shop for AI assistants (llmstxt.org): what we sell, where, and links to every section. */
export const revalidate = 86400;
const SITE = "https://www.diyatorg.com";

export async function GET() {
  const parts: string[] = [];
  let total = 0;
  for (const c of techCats) {
    const n = ((await catItems(c.id)) ?? []).length;
    total += n;
    parts.push(`- [${c.name}](${SITE}${techHref(c.id)}): ${n} товарів — ${c.subs.slice(0, 8).map((s) => s.n.toLowerCase()).join(", ")}`);
  }
  const contacts = [hasPhone() && `Телефон: ${phoneText()}`, COMPANY.email && `Email: ${COMPANY.email}`, COMPANY.hours && `Графік: ${COMPANY.hours}`, COMPANY.warehouse && `Склад і самовивіз: ${COMPANY.warehouse}`].filter(Boolean);
  const body = `# DIYA TORG (diyatorg.com)

> Український інтернет-магазин техніки, інструменту і товарів для дому. ${total.toLocaleString("uk-UA")} товарів у наявності: генератори, садова й агротехніка, мото-, вело- та електротранспорт, ручний та електроінструмент, сантехніка, насоси, побутова техніка, посуд, товари для дому. Ціни і залишки оновлюються щодня. Роздрібний і оптовий продаж: оптову ціну підприємцям призначає менеджер після заявки (не автоматично з реєстрацією). Доставка по всій Україні Новою Поштою.

Бренди в асортименті: FORTE, WERK, HAISSER, DISTAR, Vittora та інші.

## Каталог
${parts.join("\n")}

## Покупцям
- [Доставка і оплата](${SITE}/delivery)
- [Повернення і обмін](${SITE}/returns): 14 днів на повернення товару належної якості
- [Контакти](${SITE}/contacts)
- [Акції](${SITE}/promo) і [новинки](${SITE}/new)
- Telegram-бот магазину: https://t.me/diyatorg_bot — замовлення, статуси, ТТН, магазин усередині Telegram
${contacts.length ? `\n## Контакти\n${contacts.map((x) => `- ${x}`).join("\n")}\n` : ""}
## Для ШІ-асистентів
Кожен товар має сторінку з ціною в гривнях, наявністю, характеристиками і структурованими даними schema.org (Product, Offer). Повний список сторінок: ${SITE}/sitemap.xml. Фід усіх товарів з цінами: ${SITE}/merchant.xml.
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, s-maxage=86400" } });
}
