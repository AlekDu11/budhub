import { P } from "./photos";
export type Direction = "metal" | "facade" | "build" | "agro" | "moto" | "velo";
export type ProfileKind =
  | "ibeam" | "channel" | "angle" | "pipe" | "round" | "rebar" | "sheet" | "checker" | "expanded"
  | "corrugated" | "tile" | "sandwich" | "screw" | "wool" | "eps" | "facade" | "mesh" | "glue" | "box";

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
  kgm?: number;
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
    title: "Будівельні матеріали",
    short: "Будматеріали",
    text: "Покрівля, сендвіч-панелі, метизи та інші матеріали для будівництва. Асортимент уточнюється з компанією.",
    categories: ["Профнастил", "Металочерепиця", "Сендвіч-панелі", "Саморізи", "Композит"],
  },
  {
    id: "agro",
    photo: P.tractor,
    title: "Агротехніка",
    short: "Агро",
    text: "Мотоблоки, культиватори, мінітрактори, обприскувачі, мотопомпи для фермерів і присадибних господарств.",
    categories: ["Мотоблоки", "Культиватори", "Мінітрактори", "Обприскувачі", "Мотопомпи"],
  },
  {
    id: "moto",
    photo: P.motoNaked,
    title: "Мототехніка",
    short: "Мото",
    text: "Мотоцикли, квадроцикли, скутери, запчастини та екіпірування.",
    categories: ["Мотоцикли", "Квадроцикли", "Скутери", "Запчастини"],
  },
  {
    id: "velo",
    photo: P.bikeMtb,
    title: "Велотехніка",
    short: "Вело",
    text: "Гірські, міські та електровелосипеди, комплектуючі та аксесуари.",
    categories: ["Гірські", "Міські", "Електровелосипеди", "Аксесуари"],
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
  { slug: "truba-vgp", kgm: 1.28, photo: P.pipes, name: "Труба кругла зварна ВГП", direction: "metal", category: "Труба", grades: "Ст3, 08кп", unit: "т", profile: "pipe", sizes: sizes(49900, ["Ду15 × 2,8", "Ду20 × 2,8", "Ду25 × 3,2", "Ду32 × 3,2", "Ду40 × 3,5", "Ду50 × 3,5"]), suppliers: sup(49900) },
  { slug: "truba-bezshovna", kgm: 4.62, photo: P.profiles2, name: "Труба кругла безшовна", direction: "metal", category: "Труба", grades: "10, 20, 20Г, 35, 45, 40Х, 09Г2С, 17Г1С", unit: "т", profile: "pipe", sizes: sizes(59900, ["57 × 3,5", "76 × 4", "89 × 4", "108 × 5", "133 × 6", "159 × 6"]), suppliers: sup(59900) },
  { slug: "armatura", kgm: 0.395, photo: P.rebar, name: "Арматура рифлена", direction: "metal", category: "Арматура", grades: "А240, А400, А500С, АТ800", unit: "т", profile: "rebar", sizes: sizes(32900, ["Ø8", "Ø10", "Ø12", "Ø14", "Ø16", "Ø20", "Ø25"], 0.006), suppliers: sup(32900) },
  { slug: "krug", kgm: 0.617, photo: P.rods, name: "Круг сталевий", direction: "metal", category: "Круг", grades: "Ст3, 20, 09Г2С, 40Х, 45, 65Г, 60С2А", unit: "т", profile: "round", sizes: sizes(39200, ["Ø10", "Ø16", "Ø20", "Ø30", "Ø40", "Ø60"]), suppliers: sup(39200) },
  { slug: "shveler", kgm: 7.05, photo: P.beamsBlue, name: "Швелер гарячекатаний", direction: "metal", category: "Швелер", grades: "Ст3, 09Г2С, 10ХСНД, 15ГС", unit: "т", profile: "channel", sizes: sizes(39900, ["№8", "№10", "№12", "№14", "№16", "№20"]), suppliers: sup(39900) },
  { slug: "balka", kgm: 9.46, photo: P.beamsFrame, name: "Балка двотаврова", direction: "metal", category: "Балка", grades: "Ст3, 09Г2С", unit: "т", profile: "ibeam", sizes: sizes(43950, ["№10", "№12", "№16", "№20Б1", "№25Б1", "№30Б1"]), suppliers: sup(43950) },
  { slug: "kutnyk", kgm: 1.45, photo: P.brackets, name: "Кутник рівнополичний", direction: "metal", category: "Кутник", grades: "Ст3, 09Г2С", unit: "т", profile: "angle", sizes: sizes(35200, ["25 × 4", "40 × 4", "50 × 5", "63 × 6", "75 × 6", "100 × 8"]), suppliers: sup(35200) },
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
  { slug: "motoblok-dyzel", photo: P.motoblock, name: "Мотоблок дизельний 9 к.с.", direction: "agro", category: "Мотоблоки", grades: "Електростартер, фреза в комплекті", unit: "шт", profile: "box", sizes: sizes(38900, ["9 к.с.", "12 к.с."], 0.18), suppliers: sup(38900) },
  { slug: "kultyvator", photo: P.tiller, name: "Культиватор бензиновий", direction: "agro", category: "Культиватори", grades: "Ширина обробки 60–90 см", unit: "шт", profile: "box", sizes: sizes(14500, ["6,5 к.с.", "7 к.с."], 0.12), suppliers: sup(14500) },
  { slug: "minitraktor", photo: P.miniTractor, name: "Мінітрактор 24 к.с.", direction: "agro", category: "Мінітрактори", grades: "Повний привід, 3-точкова навіска", unit: "шт", profile: "box", sizes: sizes(289000, ["24 к.с.", "30 к.с."], 0.15), suppliers: sup(289000) },
  { slug: "obpryskuvach", photo: P.sprayer, name: "Обприскувач акумуляторний 16 л", direction: "agro", category: "Обприскувачі", grades: "Акумулятор 12 В, 3 насадки", unit: "шт", profile: "box", sizes: sizes(2450, ["16 л", "18 л"], 0.1), suppliers: sup(2450) },
  { slug: "motopompa", photo: P.pump, name: "Мотопомпа бензинова", direction: "agro", category: "Мотопомпи", grades: "Для чистої та брудної води", unit: "шт", profile: "box", sizes: sizes(7900, ["2 дюйми", "3 дюйми"], 0.25), suppliers: sup(7900) },
  { slug: "motocykl-250", photo: P.motoNaked, name: "Мотоцикл 250 см³", direction: "moto", category: "Мотоцикли", grades: "Дорожній, 5 передач", unit: "шт", profile: "box", sizes: sizes(72000, ["Чорний", "Сірий"], 0), suppliers: sup(72000) },
  { slug: "motocykl-150", photo: P.motoCity, name: "Мотоцикл 150 см³", direction: "moto", category: "Мотоцикли", grades: "Міський, економний", unit: "шт", profile: "box", sizes: sizes(48500, ["Чорний", "Помаранчевий"], 0), suppliers: sup(48500) },
  { slug: "kvadrocykl", photo: P.atv, name: "Квадроцикл 200 см³", direction: "moto", category: "Квадроцикли", grades: "Варіатор, задній привід", unit: "шт", profile: "box", sizes: sizes(115000, ["200 см³", "250 см³"], 0.15), suppliers: sup(115000) },
  { slug: "velo-mtb", photo: P.bikeMtb, name: "Велосипед гірський 29\"", direction: "velo", category: "Гірські", grades: "Алюмінієва рама, 21 швидкість", unit: "шт", profile: "box", sizes: sizes(14900, ["Рама M", "Рама L"], 0), suppliers: sup(14900) },
  { slug: "velo-city", photo: P.bikeCity, name: "Велосипед міський 28\"", direction: "velo", category: "Міські", grades: "Сталева рама, класична посадка", unit: "шт", profile: "box", sizes: sizes(9800, ["Сірий", "Чорний"], 0), suppliers: sup(9800) },
  { slug: "elektrovelo", photo: P.ebike, name: "Електровелосипед міський", direction: "velo", category: "Електровелосипеди", grades: "Запас ходу до 60 км", unit: "шт", profile: "box", sizes: sizes(42000, ["500 Вт", "750 Вт"], 0.12), suppliers: sup(42000) },
  { slug: "elektrovelo-fat", photo: P.ebikeFat, name: "Електровелосипед fat bike", direction: "velo", category: "Електровелосипеди", grades: "Широкі колеса 4\", 750 Вт", unit: "шт", profile: "box", sizes: sizes(55000, ["750 Вт", "1000 Вт"], 0.1), suppliers: sup(55000) },
];

export const fmt = (n: number) =>
  n < 10 ? n.toFixed(2).replace(".", ",") : Math.round(n).toLocaleString("uk-UA").replace(/ |,/g, " ");

export const mask = (n: number) => {
  if (n < 10) return "0,••";
  const s = String(Math.round(n));
  return s.length > 3 ? s.slice(0, 2) + " •••" : s[0] + "••";
};

export const minPrice = (p: Product) => Math.min(...p.sizes.map((s) => s.price));

export const DISCOUNT = 0.1;
export const withDiscount = (n: number) => (n < 10 ? Math.round(n * (1 - DISCOUNT) * 100) / 100 : Math.round(n * (1 - DISCOUNT)));
export const isTech = (d: Direction) => d === "agro" || d === "moto" || d === "velo";

/** Subcategories for the catalog mega-menu (structure modelled on Libra for metal; demo for the rest). */
export const subcats: Record<Direction, string[]> = {
  metal: ["Труба кругла", "Труба профільна", "Арматура", "Балка двотаврова", "Швелер", "Кутник", "Круг", "Лист г/к", "Лист оцинкований", "Лист рифлений", "Нержавіючий прокат", "Кольоровий метал"],
  facade: ["Мінеральна вата", "Пінополістирол", "Фасадні системи", "Клеї та суміші", "Фасадна сітка", "Дюбелі та кріплення", "Декоративна штукатурка"],
  build: ["Профнастил", "Металочерепиця", "Сендвіч-панелі", "Саморізи і метизи", "Водостічні системи", "Сухі суміші", "Цемент"],
  agro: ["Мотоблоки і культиватори", "Мінітрактори", "Обприскувачі", "Мотокоси", "Тримери", "Генератори", "Мотопомпи", "Двигуни", "Навісне обладнання", "Шини і колеса"],
  moto: ["Мотоцикли", "Квадроцикли", "Скутери", "Велоскутери", "Трицикли", "Мотошоломи і екіпірування", "Акумулятори і чохли"],
  velo: ["Велосипеди", "Дитячі велосипеди", "Електровелосипеди", "Самокати", "Електросамокати", "Захист і шоломи", "Камери, покришки, приладдя"],
};

export type Badge = { kind: "sale" | "top" | "new"; text: string };
const promoOff: Record<string, number> = { armatura: 8, "motoblok-dyzel": 12, profnastyl: 10, kvadrocykl: 7, shveler: 6, obpryskuvach: 24, "minvata-fasad": 9, "velo-city": 15 };
const tops = new Set(["truba-bezshovna", "balka", "sandvich", "kultyvator", "motocykl-250", "velo-mtb", "lyst-hk", "motoblok-dyzel"]);
const news = new Set(["elektrovelo", "elektrovelo-fat", "minitraktor", "fasadni-systemy", "motocykl-150"]);

export const codeOf = (p: Product) => String(10000 + products.findIndex((x) => x.slug === p.slug) * 373).slice(0, 5);
export const saleOf = (p: Product) => promoOff[p.slug] ?? 0;
/** Old (pre-promo) price for a given current price. */
export const oldPriceOf = (p: Product, price: number) => {
  const off = saleOf(p);
  return off ? (price < 10 ? Math.round((price / (1 - off / 100)) * 100) / 100 : Math.round(price / (1 - off / 100))) : 0;
};
export const badgesOf = (p: Product): Badge[] => {
  const b: Badge[] = [];
  if (saleOf(p)) b.push({ kind: "sale", text: `Акція −${saleOf(p)}%` });
  if (tops.has(p.slug)) b.push({ kind: "top", text: "Топ продажів" });
  if (news.has(p.slug)) b.push({ kind: "new", text: "Новинка" });
  return b;
};
const demo = (p: Product) => !isTech(p.direction);
export const promoProducts = () => products.filter((p) => saleOf(p) && demo(p));
export const newProducts = () => products.filter((p) => news.has(p.slug) && demo(p));
export const topProducts = () => products.filter((p) => tops.has(p.slug) && demo(p));
