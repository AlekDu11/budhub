import type { Metadata } from "next";
import { Home } from "./homeImpl";

export const metadata: Metadata = { alternates: { canonical: "https://www.diyatorg.com/", languages: { uk: "https://www.diyatorg.com/", ru: "https://www.diyatorg.com/ru", "x-default": "https://www.diyatorg.com/" } } };
export default function Page() { return <Home />; }
