import { redirect } from "next/navigation";
/** The Russian home page is not translated yet: the Russian catalog is the way in. */
export default function RuHome() { redirect("/ru/catalog"); }
