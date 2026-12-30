import { AdminShell } from "@/components/AdminShell";
import { RULESETS } from "@/lib/writing";

export default function Rules() {
  return (
    <AdminShell title="Правила текстів" sub="Однакові для всіх, хто пише для DIYA TORG: описи, статті, тексти розділів і пости">
      <div className="grid gap-4 lg:grid-cols-2">
        {RULESETS.map((r) => (
          <section key={r.id} className={`rounded-2xl border border-black/10 bg-white p-5 ${r.id === "common" ? "lg:col-span-2" : ""}`}>
            <h2 className="text-[18px] font-bold">{r.title}</h2>
            <p className="mt-0.5 text-[13.5px] text-black/55">{r.who}</p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[14.5px] leading-snug">{r.rules.map((x) => <li key={x}>{x}</li>)}</ol>
          </section>
        ))}
      </div>
    </AdminShell>
  );
}
