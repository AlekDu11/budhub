"use client";
import { usePathname } from "next/navigation";
import { isRuPath } from "@/lib/lang";
import { RU } from "@/lib/ru";

const norm = (s: string) => s.replace(/\s+/g, " ").trim();
/** Russian text of a Ukrainian string (the Ukrainian itself when there is no translation yet). */
export const ru = (s: string) => {
  const k = norm(s);
  let v = RU[k];
  // numbers with units («8 к.с.», «4 години», «1 рік»): only the unit changes
  if (v == null && /^[\d.,\s×x–-]+ ?(к\.с\.?|год(ин[аи]?)?|рок(и|ів)|рік|днів|дні)$/.test(k))
    v = k.replace(/к\.с(\.?)$/, "л.с$1").replace(/(\d) ?год(ин[аи]?)?$/, "$1 ч").replace(/роки$/, "года").replace(/років$/, "лет").replace(/рік$/, "год").replace(/днів$/, "дней").replace(/дні$/, "дня");
  if (v == null) return s;
  // keep the original's leading and trailing spaces: JSX splits text around {expressions}
  return (s.match(/^\s*/)?.[0] ?? "") + v + (s.match(/\s*$/)?.[0] ?? "");
};
export const useRu = () => isRuPath(usePathname());
/** Translate in client components: const t = useT(); t("В кошик"). */
export const useT = () => { const r = useRu(); return (s: string) => (r ? ru(s) : s); };
/** A piece of interface text, shown in Russian on /ru pages. */
export function T({ children }: { children: string | number }) {
  const r = useRu();
  return <>{r && typeof children === "string" ? ru(children) : children}</>;
}
