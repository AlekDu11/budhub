import { searchTitle } from "./title";
/** SEO helpers: readable product URLs and product descriptions written for buyers. */
import { fmt } from "./data";

import { translit } from "./translit";
export { translit };

export const cleanName = (n: string) => n.replace(/\s*\([^()]*\)\s*$/, "").replace(/\s+-\s+/, " ").trim();
export const itemSlug = (it: { c: number; n: string }) => `${it.c}-${translit(cleanName(it.n))}`;
export const itemHref = (d: string, it: { c: number; n: string }) => `/p/${d}/${itemSlug(it)}`;

/** Fills live prices into FAQ text: {P} retail, {R} registered-price clause. */
export const withPrices = (t: string, p: number, r: number) =>
  (p ? t : t.replace("Роздрібна ціна — {P} грн", "Ціну уточнюйте в менеджера").replace("{P} грн", "ціна за запитом")).replace("{P}", fmt(p)).replace("{R}", "")
    .replace("{SAVE}", "Підприємцям і оптовим покупцям — індивідуальні ціни після реєстрації.");

/** What a buyer gets from a section: one sentence per catalog section. */
const useFor: Record<string, string> = {
  agro: "Підходить для обробки землі на городі, присадибній ділянці чи фермі: менше ручної праці і швидший результат.",
  gen: "Дає власне світло і тепло під час відключень: живить освітлення, холодильник, котел, роутер та інструмент.",
  garden: "Допомагає швидко доглянути сад, газон і подвір'я без зайвих зусиль.",
  water: "Для водопостачання будинку, поливу і відкачування води з колодязя, свердловини чи ємності.",
  climate: "Створює комфортну температуру вдома, в офісі, гаражі чи майстерні.",
  appliances: "Зручна побутова техніка, яка щодня економить ваш час на кухні і вдома.",
  home: "Корисні речі для дому, що роблять побут зручнішим.",
  household: "Господарські товари для щоденних справ удома, на дачі і в майстерні.",
  tools: "Інструмент для ремонту, будівництва і домашньої майстерні.",
  transport: "Зручний транспорт для міста, дачі і щоденних поїздок.",
  plumbing: "Сантехніка для ремонту і облаштування ванної, кухні та інженерних мереж.",
  auto: "Товари для догляду за авто і для дороги.",
  bmat: "Матеріали для ремонту і будівництва.",
  sport: "Для активного відпочинку, спорту і подорожей.",
  dishes: "Посуд і кухонне приладдя для щоденного приготування їжі і для подарунку.",
  hand: "Ручний інструмент і витратні матеріали для ремонту та будівництва.",
};

export type SeoItem = { c: number; n: string; d: string; s: string; b: string; p: number; r: number; q: number; w: number; co: string };

export function describe(it: SeoItem, catName: string, catId: string) {
  const name = searchTitle(it.n, it.b);
  const sub = it.s && it.s !== "Інше" ? it.s : catName;
  const extra = it.d && cleanName(it.d) !== cleanName(it.n) && it.d.length > name.length + 8 ? it.d : "";
  const lead = `${name} — ${sub.toLowerCase()} від бренду ${it.b || "виробника"}${it.co ? ` (країна-виробник: ${it.co})` : ""}. ${useFor[catId] ?? ""}`.trim();
  const why = [
    it.q > 0 ? "Є в наявності." : "Доступний під замовлення: менеджер підтвердить термін поставки.",
    "Доставка Новою Поштою по всій Україні: на відділення, у поштомат або кур'єром.",
    "Гарантія виробника, обмін і повернення — згідно із законом про захист прав споживачів.",
    "Оплата при отриманні, безготівково за рахунком з ПДВ.",
    "{SAVE}",
  ];
  const faq: [string, string][] = [
    [`Скільки коштує ${name}?`, `Ціна — {P} грн{R}. Для підприємців і великих замовлень умови обговорюються з менеджером.`],
    ["Чи є товар у наявності?", it.q > 0 ? "Так, товар є в наявності. Термін відправки менеджер підтвердить після замовлення." : "Зараз товар під замовлення. Залиште заявку — менеджер підкаже термін або запропонує аналог."],
    ["Яка гарантія?", "Гарантія виробника. Обмін і повернення — згідно із законом про захист прав споживачів."],
    ["Чи можна купити оптом?", "Так. Для підприємців знижка після консультації з менеджером, рахунок з ПДВ."],
  ];
  const t0 = it.p ? `${name} — купити за ${fmt(it.p)} грн` : `${name} — купити, ціна за запитом`;
  const m0 = `${name}: ${it.p ? `ціна ${fmt(it.p)} грн` : "ціна за запитом"}${it.q > 0 ? ", є в наявності" : ""}. ${sub}, ${it.b}.`;
  // search engines cut titles past ~70 characters and descriptions past ~160: the shop name and the extras go first
  const title = t0.length + 12 <= 70 ? `${t0} | DIYA TORG` : t0;
  const tail = [" Доставка Новою Поштою по Україні, гарантія, рахунок з ПДВ для бізнесу.", " Доставка Новою Поштою по Україні.", ""].find((x) => (m0 + x).length <= 160) ?? "";
  return { name, lead, extra, why, faq, title, meta: m0 + tail };
}
