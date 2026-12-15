// Invoice and delivery-note maths, shared by the CRM page and the PDF/Excel generators.
// Site prices include VAT (ТОВ «3Д БудТорг» is a VAT payer); documents show prices without VAT, like the 1C forms the team uses.

export const SELLER = {
  name: "Товариство з обмеженою відповідальністю \"3Д БудТорг\"",
  short: "ТОВ \"3Д БудТорг\"",
  iban: "UA113052990000026002015032804",
  bank: "ПАТ \"ПРИВАТБАНК\", м.Київ",
  address: "02192, місто Київ, вулиця Миропільська, буд. 8, літ. 2Г",
  phone: "+38(067)851-86-33",
  edrpou: "45589566",
  ipn: "455895626539",
  director: "ПІКОЖ Ігор Вікторович",
  directorShort: "Пікож І. В.",
  place: "м. Київ",
};

export type DocLine = { c: string; name: string; price: number; qty: number; disc?: number; unit?: string };
export type Buyer = { name: string; code: string; address: string; phone: string; contract: string };
export const emptyBuyer: Buyer = { name: "", code: "", address: "", phone: "", contract: "Основний договір" };

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Price for one unit after the line discount, with VAT. */
export const unitWithDisc = (l: DocLine) => r2(l.price * (1 - (l.disc ?? 0) / 100));
/** Order total with VAT after discounts (what the customer pays). */
export const linesTotal = (ls: DocLine[]) => r2(ls.reduce((s, l) => s + unitWithDisc(l) * l.qty, 0));

/** Rows and totals for the document: unit price without VAT (2 decimals), sum = unit × qty, VAT 20% of the net sum. */
export function docRows(ls: DocLine[]) {
  const rows = ls.map((l, i) => {
    const net = r2(unitWithDisc(l) / 1.2);
    return { n: i + 1, c: l.c.split(":").pop() ?? l.c, name: l.name, qty: l.qty, unit: l.unit || "шт", net, sum: r2(net * l.qty) };
  });
  const net = r2(rows.reduce((s, x) => s + x.sum, 0));
  const vat = r2(net * 0.2);
  return { rows, net, vat, total: r2(net + vat) };
}

export const fmt2 = (n: number) => n.toLocaleString("uk-UA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/ | /g, " ");

// ——— сума прописом ———
const ONES_M = ["", "один", "два", "три", "чотири", "п'ять", "шість", "сім", "вісім", "дев'ять"];
const ONES_F = ["", "одна", "дві", "три", "чотири", "п'ять", "шість", "сім", "вісім", "дев'ять"];
const TEENS = ["десять", "одинадцять", "дванадцять", "тринадцять", "чотирнадцять", "п'ятнадцять", "шістнадцять", "сімнадцять", "вісімнадцять", "дев'ятнадцять"];
const TENS = ["", "", "двадцять", "тридцять", "сорок", "п'ятдесят", "шістдесят", "сімдесят", "вісімдесят", "дев'яносто"];
const HUNDS = ["", "сто", "двісті", "триста", "чотириста", "п'ятсот", "шістсот", "сімсот", "вісімсот", "дев'ятсот"];
const plural = (n: number, [one, few, many]: string[]) => {
  const a = n % 100, b = n % 10;
  return a >= 11 && a <= 14 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many;
};
function triple(n: number, fem: boolean) {
  const out: string[] = [];
  out.push(HUNDS[Math.floor(n / 100)]);
  const t = n % 100;
  if (t >= 10 && t < 20) out.push(TEENS[t - 10]);
  else { out.push(TENS[Math.floor(t / 10)]); out.push((fem ? ONES_F : ONES_M)[t % 10]); }
  return out.filter(Boolean).join(" ");
}
/** 1223920.06 → «Один мільйон двісті двадцять три тисячі дев'ятсот двадцять гривень 06 копійок» */
export function moneyWords(sum: number) {
  const total = Math.round(sum * 100);
  let uah = Math.floor(total / 100);
  const kop = total % 100;
  const groups: [string[], boolean][] = [[["гривня", "гривні", "гривень"], true], [["тисяча", "тисячі", "тисяч"], true], [["мільйон", "мільйони", "мільйонів"], false], [["мільярд", "мільярди", "мільярдів"], false]];
  const parts: string[] = [];
  let unitWord = "гривень";
  for (let i = 0; i < groups.length; i++) {
    const n = uah % 1000;
    uah = Math.floor(uah / 1000);
    const [forms, fem] = groups[i];
    if (i === 0) { unitWord = plural(n, forms); if (n) parts.unshift(triple(n, fem)); continue; }
    if (n) parts.unshift(`${triple(n, fem)} ${plural(n, forms)}`);
  }
  const words = parts.length ? parts.join(" ") : "нуль";
  const s = `${words} ${unitWord} ${String(kop).padStart(2, "0")} ${plural(kop, ["копійка", "копійки", "копійок"])}`.replace(/\s+/g, " ");
  return s[0].toUpperCase() + s.slice(1);
}

const MONTHS = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
/** 2026-11-20 → «20 листопада 2026 р.» (Kyiv date) */
export function docDate(d: Date) {
  const k = new Date(d.toLocaleString("en-US", { timeZone: "Europe/Kyiv" }));
  return `${k.getDate()} ${MONTHS[k.getMonth()]} ${k.getFullYear()} р.`;
}
