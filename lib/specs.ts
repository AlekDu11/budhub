/**
 * Characteristics for catalog filters, read from the product name and its subcategory
 * (supplier specs exist for few products, the name almost always says fuel, power, voltage).
 */
type It = { n: string; s: string };
/** Characteristics of one product from public/data/filters.json (scripts/filters.py): supplier data, grouped into ranges. */
export type Fx = Record<string, string | number>;
type Spec = { k: string; get: (it: It, fx?: Fx | null) => string | null; order?: (a: string, b: string) => number; file?: boolean };

const num = (v: string) => Number(v.replace(",", "."));
const fmtN = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace(".", ","));

/** «до 50 см³» first, then by the first number: «51–125», «126–200», ..., «понад 300». */
const byNumber = (a: string, b: string) => {
  const v = (x: string) => (x.startsWith("до ") ? -1 : 0) + Number((x.match(/\d+(?:,\d+)?/)?.[0] ?? "0").replace(",", "."));
  return v(a) - v(b);
};
/** a characteristic that only comes from the filters file */
const fromFile = (k: string, order?: (a: string, b: string) => number): Spec => ({ k, file: true, order, get: (_it, fx) => (fx?.[k] as string) ?? null });

export const SPECS: Spec[] = [
  fromFile("Тип мотоцикла"),
  fromFile("Об'єм двигуна", byNumber),
  {
    k: "Тип живлення",
    get: ({ n, s }) => {
      const t = `${n} ${s}`.toLowerCase();
      if (/дизел/.test(t)) return "Дизель";
      if (/бенз/.test(t)) return "Бензин";
      if (/акум|li-ion|\b\d{2}\s?в\b/.test(t)) return "Акумулятор";
      if (/газ(ов|\b)/.test(t)) return "Газ";
      if (/електр|мереж|\b220\s?в|\b\d{3,5}\s?вт\b/.test(t)) return "Електрика";
      return null;
    },
  },
  {
    k: "Потужність",
    // in a section with a filters file (transport) the file has the power in ranges; the name is not read there
    get: ({ n }, fx) => {
      if (fx !== undefined) return (fx?.["Потужність"] as string) ?? null;
      const hp = n.match(/(\d+(?:[.,]\d+)?)\s*(?:к\.?\s?с\.?|кс|hp)(?![а-яіїє])/i);
      if (hp) return `${fmtN(num(hp[1]))} к.с.`;
      const kw = n.match(/(\d+(?:[.,]\d+)?)\s*квт/i);
      if (kw) return `${fmtN(num(kw[1]))} кВт`;
      const w = n.match(/(\d{2,5})\s*вт(?![а-яіїє])/i);
      if (w) { const v = Number(w[1]); return v < 500 ? "до 500 Вт" : v < 1000 ? "500–999 Вт" : v < 2000 ? "1000–1999 Вт" : "від 2000 Вт"; }
      return null;
    },
    order: (a, b) => {
      const first = (x: string) => Number((x.match(/\d+(?:,\d+)?/)?.[0] ?? "0").replace(",", "."));
      const rank = (x: string) => (x.includes("кВт") ? 1 : x.includes("к.с.") ? 2 : 0) * 1e6 + (x.startsWith("до ") ? 0 : first(x));
      return rank(a) - rank(b);
    },
  },
  {
    k: "Напруга акумулятора",
    get: ({ n }) => { const m = n.match(/\b(12|14|16|18|20|21|24|36|40|48|54|60)\s?в(?![а-яіїє])/i); return m ? `${m[1]} В` : null; },
    order: (a, b) => parseInt(a) - parseInt(b),
  },
  fromFile("Охолодження"),
  fromFile("Запуск"),
  fromFile("Коробка передач"),
  fromFile("Привід"),
  fromFile("Тип акумулятора"),
  fromFile("Напруга", byNumber),
  fromFile("Розмір коліс", byNumber),
  fromFile("Розмір рами", byNumber),
  fromFile("Рама"),
  fromFile("Для кого"),
];

/** Sections that have a filters file. */
export const FX_SECTIONS = new Set(["transport"]);
