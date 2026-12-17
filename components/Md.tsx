import { GenQuiz } from "@/components/GenQuiz";
import Link from "next/link";
import { Fragment } from "react";

/** Inline: **bold** and [text](href). Internal links stay in the app. */
function inline(s: string, key = ""): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    if (m[1]) out.push(<strong key={key + i++} className="font-semibold text-ink">{m[1]}</strong>);
    else {
      const href = m[3].startsWith("/") ? encodeURI(m[3]) : m[3];
      out.push(href.startsWith("/")
        ? <Link key={key + i++} href={href} className="font-semibold text-temper underline decoration-temper/30 underline-offset-[3px] hover:decoration-temper">{m[2]}</Link>
        : <a key={key + i++} href={href} rel="noopener" className="font-semibold text-temper underline">{m[2]}</a>);
    }
    last = re.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

export const slugId = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");

/** Headings of level 2, for the table of contents. */
export const mdHeadings = (src: string) => src.split("\n").filter((l) => l.startsWith("## ")).map((l) => l.slice(3).trim());

/** Small markdown renderer for blog articles (only the syntax our articles use). */
export function Md({ src }: { src: string }) {
  const blocks = src.trim().split(/\n\s*\n/);
  return (
    <>
      {blocks.map((b, k) => {
        const lines = b.split("\n");
        const t = lines[0];
        if (t.trim() === "[[quiz:gen]]") return <div key={k} className="my-8"><GenQuiz /></div>;
        if (t.startsWith("### ")) return <h3 key={k} className="mt-8 font-display text-[21px] font-semibold tracking-[-0.015em] text-ink">{inline(t.slice(4))}</h3>;
        if (t.startsWith("## ")) return <h2 key={k} id={slugId(t.slice(3))} className="mt-12 scroll-mt-24 font-display text-[clamp(24px,2.4vw,30px)] font-semibold tracking-[-0.025em] text-ink">{inline(t.slice(3))}</h2>;
        if (t.startsWith("> ")) return <aside key={k} className="my-6 rounded-2xl border-l-4 border-temper bg-temper-soft px-5 py-4 text-[16px] leading-relaxed text-ink">{inline(lines.map((l) => l.replace(/^>\s?/, "")).join(" "))}</aside>;
        if (t.startsWith("|")) {
          const rows = lines.filter((l) => !/^\|\s*-/.test(l)).map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
          return (
            <div key={k} className="my-6 overflow-x-auto rounded-2xl shadow-[inset_0_0_0_1px_var(--color-rule)]">
              <table className="w-full min-w-[480px] border-collapse text-left text-[15px]">
                <thead><tr className="bg-paper">{rows[0].map((c, i) => <th key={i} className="px-4 py-3 font-semibold text-ink">{inline(c)}</th>)}</tr></thead>
                <tbody>{rows.slice(1).map((r, j) => <tr key={j} className="border-t border-rule-soft">{r.map((c, i) => <td key={i} className="px-4 py-3 align-top text-graphite">{inline(c)}</td>)}</tr>)}</tbody>
              </table>
            </div>
          );
        }
        if (/^(- |\d+\. )/.test(t)) {
          const ordered = /^\d+\. /.test(t);
          const items = lines.map((l) => l.replace(/^(- |\d+\. )/, ""));
          const L = ordered ? "ol" : "ul";
          return <L key={k} className={`my-4 space-y-2 pl-6 text-[17px] leading-relaxed text-graphite marker:text-temper ${ordered ? "list-decimal marker:font-semibold" : "list-disc"}`}>{items.map((x, i) => <li key={i} className="pl-1">{inline(x, `${k}-${i}-`)}</li>)}</L>;
        }
        return <p key={k} className="my-4 text-[17px] leading-[1.75] text-graphite">{lines.map((l, i) => <Fragment key={i}>{i > 0 && " "}{inline(l, `${k}-${i}-`)}</Fragment>)}</p>;
      })}
    </>
  );
}
