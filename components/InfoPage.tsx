import Link from "@/components/L";
import { T } from "@/components/T";
import { COMPANY } from "@/lib/company";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CallButton } from "./CallButton";
import { Ico } from "./Icons";

export type Block = { icon: string; title: string; text: React.ReactNode };

/** Static information page (delivery, returns, service, contacts) in one consistent layout. */
export function InfoPage({ title, lead, blocks, children }: { title: string; lead: string; blocks: Block[]; note?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink"><T>Головна</T></Link> / {title}</nav>
        <h1 className="mt-4 font-display text-[clamp(30px,3.4vw,46px)] font-semibold tracking-[-0.03em]">{title}</h1>
        <p className="mt-3 max-w-[64ch] text-[17px] leading-relaxed text-graphite">{lead}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {blocks.map((b) => (
            <section key={b.title} className="rounded-[22px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-rule)]">
              <h2 className="flex items-center gap-3 font-display text-[20px] font-semibold"><span className="grid h-11 w-11 place-items-center rounded-xl bg-temper-soft text-temper"><Ico d={b.icon} /></span>{b.title}</h2>
              <div className="mt-3 space-y-2 text-[15.5px] leading-relaxed text-graphite">{b.text}</div>
            </section>
          ))}
        </div>
        {children}
        <div className="mt-8 flex flex-wrap items-center gap-4 rounded-[22px] bg-ink p-6 text-white md:p-8">
          <p className="min-w-[240px] flex-1 font-display text-[22px] font-semibold"><T>Залишилися питання? Менеджер відповість за кілька хвилин.</T></p>
          <CallButton topic={title} className="rounded-xl bg-temper px-6 py-3.5 text-[15px] font-semibold hover:bg-temper-deep"><T>Замовити дзвінок</T></CallButton>
          {COMPANY.telegram && <a href={COMPANY.telegram} className="rounded-xl bg-[#229ED9] px-6 py-3.5 text-[15px] font-semibold"><T>Написати в Telegram</T></a>}
        </div>
      </main>
      <Footer />
    </>
  );
}
