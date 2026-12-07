import Link from "next/link";
import { Logo } from "./Header";
import { techCats, techHref } from "@/lib/tech";

const info = [["/delivery", "Доставка і оплата"], ["/returns", "Повернення і обмін"], ["/service", "Сервіс і гарантія"], ["/promo", "Акції"], ["/new", "Новинки"], ["/contacts", "Контакти"]];

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-[#C3C8CE]">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 sm:grid-cols-2 md:px-8 lg:grid-cols-[1.3fr_1fr_1fr_1.1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed">Мото-, вело- та електротранспорт, агро- і садова техніка, генератори і насоси з наявності. Доставка по всій Україні.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {["Visa", "Mastercard", "Apple Pay", "Google Pay"].map((x) => <span key={x} className="rounded-md bg-white/10 px-2 py-1 text-[12px] font-semibold text-white">{x}</span>)}
          </div>
        </div>
        <nav className="text-[15px] leading-8" aria-label="Каталог">
          <div className="mb-1 font-semibold text-white">Каталог</div>
          {techCats.map((c) => <Link key={c.id} href={techHref(c.id)} className="block hover:text-white">{c.name}</Link>)}
        </nav>
        <nav className="text-[15px] leading-8" aria-label="Покупцям">
          <div className="mb-1 font-semibold text-white">Покупцям</div>
          {info.map(([h, t]) => <Link key={h} href={h} className="block hover:text-white">{t}</Link>)}
        </nav>
        <div>
          <div className="mb-2 text-[15px] font-semibold text-white">Контакти</div>
          <a href="tel:+380000000000" className="tnum block font-display text-[20px] font-semibold text-white">+38 (0__) ___-__-__</a>
          <p className="mt-1 text-[14px]">Пн–Пт 8:00–18:00</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href="#" className="rounded-full bg-[#229ED9] px-4 py-2.5 text-[14px] font-medium text-white">Telegram</a>
            <a href="#" className="rounded-full bg-[#7360F2] px-4 py-2.5 text-[14px] font-medium text-white">Viber</a>
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1280px] flex-wrap justify-between gap-3 border-t border-white/10 px-5 py-5 text-[13px] md:px-8">
        <span>© 2026 3Д БудТорг. Прототип: ціни з прайсу постачальника, фото — budpostach.ua.</span>
        <Link href="/admin" className="hover:text-white">Вхід для партнерів</Link>
      </div>
    </footer>
  );
}
