import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { products } from "@/lib/data";

export const metadata = { title: "Акції | 3Д БудТорг" };

const promo: [string, string][] = [
  ["armatura", "Акція"], ["motoblok-dyzel", "Хіт сезону"], ["elektrovelo", "Новинка"], ["profnastyl", "Акція"],
  ["kvadrocykl", "Акція"], ["minvata-fasad", "Хіт сезону"], ["shveler", "Акція"], ["obpryskuvach", "Новинка"],
];

export default function Promo() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1280px] px-5 pt-10 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / Акції</nav>
        <div className="mt-4 rounded-[28px] bg-straw-soft p-7 md:p-10">
          <span className="rounded-full bg-straw px-3 py-1 text-[13px] font-semibold text-white">Акції тижня</span>
          <h1 className="mt-4 font-display text-[clamp(34px,4vw,54px)] font-semibold leading-none tracking-[-0.035em]">Акції та спеціальні ціни</h1>
          <p className="mt-4 max-w-[60ch] text-[17px] text-[#5B4A24]">Знижка за реєстрацію діє і на акційні товари. Кількість обмежена залишком на складі постачальника.</p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {promo.map(([s, b]) => <ProductCard key={s} p={products.find((p) => p.slug === s)!} badge={b} />)}
        </div>
      </main>
      <Footer />
    </>
  );
}
