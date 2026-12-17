/**
 * Product names as people search for them.
 * Supplier names look like "Електростанція бензинова (1 Ф) - FG3800 (3кВт) (ФОРТЕ)";
 * buyers type "генератор бензиновий forte fg3800 3 квт". This turns the first into
 * "Генератор бензиновий Forte FG3800, 3 кВт". Only the words change: the original name
 * stays for invoices, waybills and matching with the supplier, and URLs keep the old slug.
 */

/** Supplier type words → the words buyers use (longest first). */
const TYPES: [RegExp, string][] = [
  [/^Електростанція інверторна бензинова \(1 Ф\)/i, "Генератор інверторний бензиновий"],
  [/^Електростанція інверторна бензинова \(3 Ф\)/i, "Генератор інверторний бензиновий трифазний"],
  [/^Електростанція інверторна/i, "Генератор інверторний"],
  [/^Електростанція бензинова \(1 Ф\)/i, "Генератор бензиновий"],
  [/^Електростанція бензинова \(3 Ф\)/i, "Генератор бензиновий трифазний"],
  [/^Електростанція дизельна \(1 Ф\)/i, "Генератор дизельний"],
  [/^Електростанція дизельна \(3 Ф\)/i, "Генератор дизельний трифазний"],
  [/^Електростанція газова/i, "Генератор газовий"],
  [/^Електростанція бензин[оі]-газова/i, "Генератор бензиново-газовий"],
  [/^Електростанція/i, "Генератор"],
  [/^Культиватор МКБ ПОВІТРЯ, бенз\./i, "Культиватор бензиновий"],
  [/^Культиватор ПОВІТРЯ, бенз\./i, "Мотоблок бензиновий"],
  [/^Культиватор ПОВІТРЯ, дизель/i, "Мотоблок дизельний"],
  [/^Мотоблок ВОДА, дизель/i, "Мотоблок дизельний з водяним охолодженням"],
  [/^Мотоблок \(ВОДА\)/i, "Мотоблок з водяним охолодженням"],
  [/^Дриль-шурупокрут \(акум\)/i, "Шуруповерт акумуляторний"],
  [/^Дриль-шурупокрут \(електро\)/i, "Шуруповерт мережевий"],
  [/^Кондиціонер \(Спліт-система, Інверторний\)/i, "Кондиціонер інверторний (спліт-система)"],
  [/^Стабілізатор релейний \(1 Ф\)/i, "Стабілізатор напруги релейний"],
  [/^Зварювальний Інвертор/i, "Зварювальний інвертор"],
];

/** Abbreviations inside the specs → plain words. */
const SPECS: [RegExp, string][] = [
  [/(\d)\s*кВт/g, "$1 кВт"],
  [/(\d)\s*Вт(?![а-яіїєґА-ЯІЇЄҐ])/g, "$1 Вт"],
  [/(\d)\s*кс(?![а-яіїєґА-ЯІЇЄҐ])/g, "$1 к.с."],
  [/руч\.\s*старт/g, "ручний стартер"],
  [/ел\.\s*старт/g, "електростартер"],
  [/\s{2,}/g, " "],
];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The supplier spells some brands in Cyrillic. */
const ALIASES: Record<string, string[]> = { Forte: ["ФОРТЕ"], "Сталь": ["СТАЛЬ"], "Молот": ["МОЛОТ"] };

export function searchTitle(raw: string, brand?: string): string {
  let n = raw.replace(/\s+/g, " ").trim();
  const b = (brand ?? "").trim();
  const spellings = b ? [b, ...(ALIASES[b] ?? [])] : [];

  // 1. a leading article code: "(23517) Ніж…" is dropped, "VS-T11-3050 Рушник…" moves to the end
  let code = "";
  const lead = n.match(/^\(([A-Z]{0,3}\d{3,6}[A-Z]?)\)\s+/) ?? n.match(/^([A-Z]{1,4}[A-Z0-9.]*-[A-Z0-9.-]*\d[A-Z0-9.-]*|[A-Z]{2}\d{3,}[A-Z]?)\s+(?=[А-ЯІЇЄҐ])/);
  if (lead) { code = /^\(/.test(lead[0]) ? "" : lead[1]; n = n.slice(lead[0].length); }

  // 2. the brand at the end, in brackets or bare: "(GRUNHELM)", " HAISSER", " Сталь"
  let hadBrand = false;
  for (const s of spellings) {
    const re = new RegExp(`\\s*\\(?\\s*${esc(s)}\\s*\\)?\\s*$`, "i");
    if (re.test(n)) { n = n.replace(re, "").replace(/,\s*$/, "").trim(); hadBrand = true; break; }
  }

  // 3. supplier type words → buyer words
  for (const [re, to] of TYPES) if (re.test(n)) { n = n.replace(re, to); break; }

  // 4. "Тип - MODEL (specs)" → "Тип Brand MODEL, specs"
  const parts = n.split(/\s+-\s+/);
  let type = parts.length > 1 ? parts[0] : "";
  let rest = parts.length > 1 ? parts.slice(1).join(" - ") : n;
  // the brand already written inside the rest ("FORTE МКБ-25") → keep it there, in proper case
  const inRest = spellings.find((s) => new RegExp(`(^|[\\s(,])${esc(s)}(?=$|[\\s),])`, "i").test(rest) || new RegExp(`(^|[\\s(,])${esc(s)}(?=$|[\\s),])`, "i").test(type));
  // a brand of several words ("Gusto Premium") counts as written when all its words are in the name
  const allWords = b.split(/\s+/).length > 1 && b.split(/\s+/).every((w) => new RegExp(`(^|[\\s(,])${esc(w)}(?=$|[\\s),])`, "i").test(`${type} ${rest}`));
  if (inRest && b) {
    const fix = (t: string) => t.replace(new RegExp(`(^|[\\s(,])${esc(inRest)}(?=$|[\\s),])`, "gi"), `$1${b}`);
    rest = fix(rest); type = fix(type);
  }
  // the last bracket of specs → after a comma: "FG3800 (3 кВт)" → "FG3800, 3 кВт"
  rest = rest.replace(/\s*\(([^()]*\d[^()]*)\)\s*$/, ", $1");

  const brandWord = b && !inRest && !allWords ? b : "";
  let out: string;
  if (type) out = [type, brandWord, rest].filter(Boolean).join(" ");
  else if (brandWord) {
    // no dash: the brand goes right before the model code (a token with Latin letters and digits), else at the end
    const tokens = rest.split(" ");
    // before the first comma: a Latin token with digits ("GOC-CB54SOL"), else any Latin token ("WIND")
    const comma = tokens.findIndex((t) => t.endsWith(","));
    const head = comma < 0 ? tokens.length : comma + 1;
    let k = tokens.findIndex((t, i) => i > 0 && i < head && /[A-Za-z]/.test(t) && /\d/.test(t));
    if (k < 0) k = tokens.findIndex((t, i) => i > 0 && i < head && /^[A-Z][A-Za-z0-9-]+,?$/.test(t));
    if (k > 0) tokens.splice(k, 0, brandWord); else tokens.push(brandWord);
    out = tokens.join(" ");
  } else out = rest;
  if (code) out += `, ${code}`;
  for (const [re, to] of SPECS) out = out.replace(re, to);
  out = out.replace(/\s+,/g, ",").replace(/,\s*,/g, ",").replace(/\s{2,}/g, " ").trim();
  return out.charAt(0).toUpperCase() + out.slice(1);
}
