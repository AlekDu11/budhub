import { searchTitle } from "./title";
/** SEO helpers: readable product URLs and product descriptions written for buyers. */
import { fmt } from "./data";

import { translit } from "./translit";
export { translit };

export const cleanName = (n: string) => n.replace(/\s*\([^()]*\)\s*$/, "").replace(/\s+-\s+/, " ").trim();
export const itemSlug = (it: { c: number; n: string }) => `${it.c}-${translit(cleanName(it.n))}`;
export const itemHref = (d: string, it: { c: number; n: string }) => `/p/${d}/${itemSlug(it)}`;

/** Fills live prices into FAQ text: {P} retail, {R} registered-price clause. */
export const withPrices = (t: string, p: number, r: number, ru = false) =>
  (p ? t : t.replace("Роздрібна ціна — {P} грн", "Ціну уточнюйте в менеджера").replace("{P} грн", ru ? "цена по запросу" : "ціна за запитом")).replace("{P}", fmt(p)).replace("{R}", "")
    .replace("{SAVE}", ru ? "Предпринимателям и оптовым покупателям — индивидуальные цены после регистрации." : "Підприємцям і оптовим покупцям — індивідуальні ціни після реєстрації.");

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

const useForRu: Record<string, string> = {
  agro: "Подходит для обработки земли на огороде, приусадебном участке или ферме: меньше ручного труда и быстрее результат.",
  gen: "Дает собственный свет и тепло во время отключений: питает освещение, холодильник, котел, роутер и инструмент.",
  garden: "Помогает быстро ухаживать за садом, газоном и двором без лишних усилий.",
  water: "Для водоснабжения дома, полива и откачки воды из колодца, скважины или емкости.",
  climate: "Создает комфортную температуру дома, в офисе, гараже или мастерской.",
  appliances: "Удобная бытовая техника, которая каждый день экономит ваше время на кухне и дома.",
  home: "Полезные вещи для дома, которые делают быт удобнее.",
  household: "Хозяйственные товары для ежедневных дел дома, на даче и в мастерской.",
  tools: "Инструмент для ремонта, строительства и домашней мастерской.",
  transport: "Удобный транспорт для города, дачи и ежедневных поездок.",
  plumbing: "Сантехника для ремонта и обустройства ванной, кухни и инженерных сетей.",
  auto: "Товары для ухода за авто и для дороги.",
  bmat: "Материалы для ремонта и строительства.",
  sport: "Для активного отдыха, спорта и путешествий.",
  dishes: "Посуда и кухонные принадлежности для ежедневного приготовления еды и для подарка.",
  hand: "Ручной инструмент и расходные материалы для ремонта и строительства.",
};

/** The Russian page of a product: its translated name (or the Ukrainian one until translated) and texts. */
export function describeRu(it: SeoItem, catName: string, catId: string, ruName: string | null, sub: string) {
  const name = ruName || searchTitle(it.n, it.b);
  const lead = `${name} — ${sub.toLowerCase()} от бренда ${it.b || "производителя"}${it.co ? ` (страна-производитель: ${it.co})` : ""}. ${useForRu[catId] ?? ""}`.trim();
  const why = [
    it.q > 0 ? "Есть в наличии." : "Доступен под заказ: менеджер подтвердит срок поставки.",
    "Доставка Новой Почтой по всей Украине: в отделение, почтомат или курьером.",
    "Гарантия производителя, обмен и возврат — согласно закону о защите прав потребителей.",
    "Оплата при получении, безналично по счету с НДС.",
    "{SAVE}",
  ];
  const faq: [string, string][] = [
    [`Сколько стоит ${name}?`, `Цена — {P} грн{R}. Для предпринимателей и крупных заказов условия обсуждаются с менеджером.`],
    ["Есть ли товар в наличии?", it.q > 0 ? "Да, товар есть в наличии. Срок отправки менеджер подтвердит после заказа." : "Сейчас товар под заказ. Оставьте заявку — менеджер подскажет срок или предложит аналог."],
    ["Какая гарантия?", "Гарантия производителя. Обмен и возврат — согласно закону о защите прав потребителей."],
    ["Можно ли купить оптом?", "Да. Для предпринимателей скидка после консультации с менеджером, счет с НДС."],
  ];
  const t0 = it.p ? `${name} — купить за ${fmt(it.p)} грн` : `${name} — купить, цена по запросу`;
  const m0 = `${name}: ${it.p ? `цена ${fmt(it.p)} грн` : "цена по запросу"}${it.q > 0 ? ", есть в наличии" : ""}. ${sub}, ${it.b}.`;
  const title = t0.length + 12 <= 70 ? `${t0} | DIYA TORG` : t0;
  const tail = [" Доставка Новой Почтой по Украине, гарантия, счет с НДС для бизнеса.", " Доставка Новой Почтой по Украине.", ""].find((x) => (m0 + x).length <= 160) ?? "";
  return { name, lead, extra: "", why, faq, title, meta: m0 + tail };
}

export type SeoItem = { c: number; n: string; d: string; s: string; b: string; p: number; r: number; q: number; w: number; co: string };

/** Supplier characteristics that tell a shopper something (not codes, brand, category or country). */
const SKIP_SPEC = /^(код|штрих|бренд|категорі|країна|гарантія|колір|виробник)/i;
export function keySpecs(ch: [string, string][] | undefined, name = "", n = 3) {
  const nm = name.toLowerCase().replace(/\s+/g, "");
  return (ch ?? [])
    .filter(([k, v]) => v && !SKIP_SPEC.test(k) && v.length <= 24 && !(v.length >= 3 && nm.includes(v.toLowerCase().replace(/\s+/g, ""))))
    .slice(0, n)
    .map(([k, v]) => `${k.toLowerCase()} ${v.replace(/\.$/, "").replace(/^([А-ЯІЇЄҐ])(?=[а-яіїєґ'])/, (c) => c.toLowerCase())}`);
}

/**
 * Meta description for a product: what it is with its key characteristics, stock, price and delivery, in that order,
 * within ~160 characters (fewer characteristics for long names, then the last parts dropped).
 * Google shows it instead of the raw characteristics list.
 */
export function productDesc(it: SeoItem, name: string, ch: [string, string][] | undefined) {
  const stock = it.q > 0 ? "Є в наявності." : "Під замовлення.";
  let head = `${name}.`;
  for (let n = 3; n > 0; n--) {
    const specs = keySpecs(ch, name, n);
    const h = `${name}${specs.length ? `: ${specs.join(", ")}` : ""}.`;
    if (h.length + stock.length + 1 <= 160) { head = h; break; }
  }
  const parts = [head, stock, it.p ? `Ціна ${fmt(it.p)} грн.` : "", "Доставка Новою Поштою по Україні.", "Рахунок з ПДВ для бізнесу."].filter(Boolean);
  let out = "";
  for (const x of parts) { if ((out + " " + x).trim().length > 160) break; out = (out + " " + x).trim(); }
  return out || head.slice(0, 157) + "…";
}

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
