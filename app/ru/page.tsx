import type { Metadata } from "next";
import { Home } from "../homeImpl";

export const metadata: Metadata = {
  title: "DIYA TORG: техника, инструмент и товары для дома в Украине",
  description: "Генераторы, мотоблоки, мото и вело, инструмент, техника для дома: 16 000+ товаров из наличия. Цены ежедневно, доставка Новой Почтой по всей Украине.",
  openGraph: { locale: "ru_UA" },
  alternates: { canonical: "https://www.diyatorg.com/ru", languages: { uk: "https://www.diyatorg.com/", ru: "https://www.diyatorg.com/ru", "x-default": "https://www.diyatorg.com/" } },
};
export default function Page() { return <Home lang="ru" />; }
