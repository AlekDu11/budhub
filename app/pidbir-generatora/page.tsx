import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { GenQuiz } from "@/components/GenQuiz";

export const metadata: Metadata = {
  title: "Підбір генератора за 30 секунд — калькулятор потужності | DIYA TORG",
  description: "Дайте відповідь на 4 питання — порахуємо потрібну потужність з пусковими струмами і підберемо генератор або зарядну станцію з наявності з цінами.",
  alternates: { canonical: "/pidbir-generatora" },
};

export default function Page() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1080px] px-5 pt-6 md:px-8">
        <nav className="text-[14px] text-graphite"><Link href="/" className="hover:text-ink">Головна</Link> / <Link href="/catalog?d=gen" className="hover:text-ink">Генератори</Link> / Підбір</nav>
        <h1 className="mt-4 font-display text-[clamp(30px,3.6vw,46px)] font-semibold leading-[1.08] tracking-[-0.03em]">Підберемо генератор за 30 секунд</h1>
        <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-graphite">Чотири питання — і ви побачите потрібну потужність та 2–3 моделі з наявності з цінами. Без реєстрації.</p>
        <div className="mt-7"><GenQuiz /></div>
        <p className="mt-6 text-[14.5px] text-graphite">Хочете розібратися самі? <Link href="/blog/kalkulyator-potuzhnosti-generatora" className="font-semibold text-temper hover:underline">Скільки кВт потрібно: готові розрахунки</Link> · <Link href="/blog/yak-obraty-generator-dlya-domu" className="font-semibold text-temper hover:underline">Як обрати генератор для дому</Link> · <Link href="/blog/zaryadna-stantsiya-chy-generator" className="font-semibold text-temper hover:underline">Зарядна станція чи генератор</Link></p>
      </main>
      <Footer />
    </>
  );
}
