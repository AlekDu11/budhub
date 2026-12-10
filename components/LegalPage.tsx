import Link from "next/link";
import { Header } from "./Header";
import { Footer } from "./Footer";

/** Long legal text (offer, privacy policy) in a readable single column. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[820px] px-5 pt-6 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / {title}</nav>
        <h1 className="mt-4 font-display text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.03em]">{title}</h1>
        <p className="mt-2 text-[14px] text-mist">Редакція від {updated}</p>
        <article className="mt-8 space-y-4 text-[15.5px] leading-relaxed text-ink [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-[20px] [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-1.5">
          {children}
        </article>
      </main>
      <Footer />
    </>
  );
}
