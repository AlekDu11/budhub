import { P } from "./photos";
export type Direction = "metal" | "facade" | "build";
export type ProfileKind =
  | "ibeam" | "channel" | "angle" | "pipe" | "round" | "rebar" | "sheet" | "checker" | "expanded"
  | "corrugated" | "tile" | "sandwich" | "screw" | "wool" | "eps" | "facade" | "mesh" | "glue";

export type Size = { label: string; price: number; stock: number };
export type Product = {
  slug: string;
  name: string;
  direction: Direction;
  category: string;
  grades: string;
  unit: string;
  profile: ProfileKind;
  photo: string;
  sizes: Size[];
  suppliers: { name: string; price: number; updated: string }[];
};

export const directions: { id: Direction; title: string; short: string; text: string; categories: string[]; photo: string }[] = [
  {
    id: "metal",
    photo: P.bars,
    title: "Металопрокат і конструкції",
    short: "Металопрокат",
    text: "Чорний, нержавіючий і кольоровий метал. Різка в розмір, гнуття, зварювання, виготовлення за кресленнями.",
    categories: ["Труба", "Арматура", "Балка", "Швелер", "Кутник", "Круг", "Лист"],
  },
  {
    id: "facade",
    photo: P.scaffold,
    title: "Фасади та утеплення",
    short: "Фасад і утеплення",
    text: "Утеплювачі, фасадні системи, клеї, сітка й кріплення — повний комплект для фасадної бригади.",
    categories: ["Мінвата", "Пінополістирол", "Фасадні системи", "Клеї", "Сітка", "Дюбелі"],
  },
  {
    id: "build",
    photo: P.roofGrey,
    title: "Покрівля та будматеріали",
    short: "Покрівля і будматеріали",
    text: "Профнастил, металочерепиця, сендвіч-панелі, метизи та композитна арматура для об'єкта будь-якого масштабу.",
    categories: ["Профнастил", "Металочерепиця", "Сендвіч-панелі", "Саморізи", "Композит"],
  },
];

const sup = (base: number) => [
  { name: "Постачальник «Схід-Метал»", price: Math.round(base * 1.03), updated: "сьогодні, 08:40" },
  { name: "Постачальник «Дніпро-Прокат»", price: base, updated: "сьогодні, 09:00" },
  { name: "Постачальник «Захід-Сталь»", price: Math.round(base * 1.06), updated: "вчора, 18:15" },
];

const sizes = (base: number, labels: string[], step = 0.012): Size[] =>
  labels.map((label, i) => ({ label, price: Math.round((base * (1 + i * step)) / 10) * 10, stock: [42, 18, 7, 64, 0, 23, 11, 35][i % 8] }));

export const products: Product[] = [
  { slug: "truba-vgp", photo: P.pipes, name: "Труба кругла зварна ВГП", direction: "metal", category: "Труба", grades: "Ст3, 08кп", unit: "т", profile: "pipe", sizes: sizes(49900, ["Ду15 × 2,8", "Ду20 × 2,8", "Ду25 × 3,2", "Ду32 × 3,2", "Ду40 × 3,5", "Ду50 × 3,5"]), suppliers: sup(49900) },
  { slug: "truba-bezshovna", photo: P.profiles2, name: "Труба кругла безшовна", direction: "metal", category: "Труба", grades: "10, 20, 20Г, 35, 45, 40Х, 09Г2С, 17Г1С", unit: "т", profile: "pipe", sizes: sizes(59900, ["57 × 3,5", "76 × 4", "89 × 4", "108 × 5", "133 × 6", "159 × 6"]), suppliers: sup(59900) },
  { slug: "armatura", photo: P.rebar, name: "Арматура рифлена", direction: "metal", category: "Арматура", grades: "А240, А400, А500С, АТ800", unit: "т", profile: "rebar", sizes: sizes(32900, ["Ø8", "Ø10", "Ø12", "Ø14", "Ø16", "Ø20", "Ø25"], 0.006), suppliers: sup(32900) },
  { slug: "krug", photo: P.rods, name: "Круг сталевий", direction: "metal", category: "Круг", grades: "Ст3, 20, 09Г2С, 40Х, 45, 65Г, 60С2А", unit: "т", profile: "round", sizes: sizes(39200, ["Ø10", "Ø16", "Ø20", "Ø30", "Ø40", "Ø60"]), suppliers: sup(39200) },
  { slug: "shveler", photo: P.beamsBlue, name: "Швелер гарячекатаний", direction: "metal", category: "Швелер", grades: "Ст3, 09Г2С, 10ХСНД, 15ГС", unit: "т", profile: "channel", sizes: sizes(39900, ["№8", "№10", "№12", "№14", "№16", "№20"]), suppliers: sup(39900) },
  { slug: "balka", photo: P.beamsFrame, name: "Балка двотаврова", direction: "metal", category: "Балка", grades: "Ст3, 09Г2С", unit: "т", profile: "ibeam", sizes: sizes(43950, ["№10", "№12", "№16", "№20Б1", "№25Б1", "№30Б1"]), suppliers: sup(43950) },
  { slug: "kutnyk", photo: P.brackets, name: "Кутник рівнополичний", direction: "metal", category: "Кутник", grades: "Ст3, 09Г2С", unit: "т", profile: "angle", sizes: sizes(35200, ["25 × 4", "40 × 4", "50 × 5", "63 × 6", "75 × 6", "100 × 8"]), suppliers: sup(35200) },
  { slug: "lyst-hk", photo: P.coilsDark, name: "Лист гарячекатаний", direction: "metal", category: "Лист", grades: "Ст3, 20, 45, 40Х, 65Г, 09Г2С", unit: "т", profile: "sheet", sizes: sizes(36200, ["2 мм", "3 мм", "4 мм", "6 мм", "8 мм", "10 мм"]), suppliers: sup(36200) },
  { slug: "lyst-ocynk", photo: P.coils, name: "Лист оцинкований", direction: "metal", category: "Лист", grades: "08кп, DX51D, S280GD", unit: "т", profile: "sheet", sizes: sizes(52900, ["0,45 мм", "0,5 мм", "0,7 мм", "1,0 мм", "1,5 мм"]), suppliers: sup(52900) },
  { slug: "lyst-ryflenyi", photo: P.checker, name: "Лист рифлений", direction: "metal", category: "Лист", grades: "Ст3", unit: "т", profile: "checker", sizes: sizes(44900, ["3 мм", "4 мм", "5 мм", "6 мм"]), suppliers: sup(44900) },
  { slug: "lyst-pvl", photo: P.profiles, name: "Лист просічно-витяжний", direction: "metal", category: "Лист", grades: "ПВЛ 306, 406, 506, 608", unit: "т", profile: "expanded", sizes: sizes(44900, ["ПВЛ 306", "ПВЛ 406", "ПВЛ 506", "ПВЛ 608"]), suppliers: sup(44900) },

  { slug: "minvata-fasad", photo: P.attic, name: "Мінеральна вата фасадна", direction: "facade", category: "Мінвата", grades: "Щільність 120–150 кг/м³", unit: "м³", profile: "wool", sizes: sizes(3650, ["50 мм", "80 мм", "100 мм", "150 мм"], 0.01), suppliers: sup(3650) },
  { slug: "eps-fasad", photo: P.facadeNet, name: "Пінополістирол фасадний", direction: "facade", category: "Пінополістирол", grades: "ПСБ-С 25, ПСБ-С 35", unit: "м³", profile: "eps", sizes: sizes(2380, ["50 мм", "80 мм", "100 мм"], 0.01), suppliers: sup(2380) },
  { slug: "fasadni-systemy", photo: P.facadeOld, name: "Фасадні системи", direction: "facade", category: "Фасадні системи", grades: "Єврофасад, сайдинг", unit: "м²", profile: "facade", sizes: sizes(390, ["Сайдинг металевий", "Єврофасад", "Фасадна касета"], 0.08), suppliers: sup(390) },
  { slug: "klei-armuvannia", photo: P.scaffold, name: "Клей для утеплювача та армування", direction: "facade", category: "Клеї", grades: "Мішок 25 кг", unit: "міш.", profile: "glue", sizes: sizes(420, ["Для приклеювання", "Для армування", "Універсальний"], 0.05), suppliers: sup(420) },
  { slug: "sitka-fasadna", photo: P.facadeNet, name: "Сітка фасадна склотканинна", direction: "facade", category: "Сітка", grades: "145–160 г/м², рулон 50 м²", unit: "рул.", profile: "mesh", sizes: sizes(1150, ["145 г/м²", "160 г/м²"], 0.06), suppliers: sup(1150) },

  { slug: "profnastyl", photo: P.ribbed, name: "Профнастил", direction: "build", category: "Профнастил", grades: "Стіновий, покрівельний, несучий", unit: "м²", profile: "corrugated", sizes: sizes(250, ["ПС-8", "ПС-20", "ПК-35", "Н-60"], 0.08), suppliers: sup(250) },
  { slug: "metalocherepytsia", photo: P.roofGrey, name: "Металочерепиця", direction: "build", category: "Металочерепиця", grades: "Матова, глянцева", unit: "м²", profile: "tile", sizes: sizes(290, ["Глянець 0,45", "Мат 0,5"], 0.1), suppliers: sup(290) },
  { slug: "sandvich", photo: P.metalBuilding, name: "Сендвіч-панелі", direction: "build", category: "Сендвіч-панелі", grades: "Покрівельні, стінові", unit: "м²", profile: "sandwich", sizes: sizes(1099, ["Стінова 80 мм", "Стінова 100 мм", "Покрівельна 100 мм", "Покрівельна 150 мм"], 0.07), suppliers: sup(1099) },
  { slug: "samorizy", photo: P.screws, name: "Саморізи покрівельні", direction: "build", category: "Саморізи", grades: "По дереву, по металу", unit: "шт", profile: "screw", sizes: [{ label: "4,8 × 29", price: 0.79, stock: 9000 }, { label: "4,8 × 35", price: 0.85, stock: 7000 }, { label: "5,5 × 25", price: 0.92, stock: 4000 }], suppliers: [{ name: "Постачальник «Схід-Метал»", price: 0.82, updated: "сьогодні, 08:40" }, { name: "Постачальник «Дніпро-Прокат»", price: 0.79, updated: "сьогодні, 09:00" }] },
];

export const fmt = (n: number) =>
  n < 10 ? n.toFixed(2).replace(".", ",") : Math.round(n).toLocaleString("uk-UA").replace(/ |,/g, " ");

export const mask = (n: number) => {
  if (n < 10) return "0,••";
  const s = String(Math.round(n));
  return s.length > 3 ? s.slice(0, 2) + " •••" : s[0] + "••";
};

export const minPrice = (p: Product) => Math.min(...p.sizes.map((s) => s.price));
