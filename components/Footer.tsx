import Link from "next/link";
import { CallButton } from "./CallButton";
import { COMPANY, hasPhone, phoneHref, phoneText, legalReady } from "@/lib/company";
import { Logo } from "./Header";
import { techCats, techHref } from "@/lib/tech";

const info = [["/delivery", "Доставка і оплата"], ["/returns", "Повернення і обмін"], ["/service", "Сервіс і гарантія"], ["/promo", "Акції"], ["/new", "Новинки"], ["/contacts", "Контакти"]];

export function Footer() {
  return (
    <footer className="tg-hide mt-16 bg-ink pb-16 text-[#C3C8CE] md:mt-24 md:pb-0">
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
          {hasPhone() && <a href={phoneHref()} className="tnum block font-display text-[20px] font-semibold text-white">{phoneText()}</a>}
          {COMPANY.email && <a href={`mailto:${COMPANY.email}`} className="mt-1 block text-[15px] hover:text-white">{COMPANY.email}</a>}
          {COMPANY.hours && <p className="mt-1 text-[14px]">{COMPANY.hours}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <CallButton topic="З підвалу сайту" className="rounded-full bg-temper px-4 py-2.5 text-[14px] font-medium text-white">Замовити дзвінок</CallButton>
            {COMPANY.telegram && <a href={COMPANY.telegram} className="rounded-full bg-[#229ED9] px-4 py-2.5 text-[14px] font-medium text-white">Telegram</a>}
            {COMPANY.viber && <a href={COMPANY.viber} className="rounded-full bg-[#7360F2] px-4 py-2.5 text-[14px] font-medium text-white">Viber</a>}
          </div>
          {COMPANY.legalName && <p className="mt-4 text-[12.5px] leading-relaxed text-white/50">{COMPANY.legalName}{COMPANY.edrpou ? `, ${COMPANY.edrpou}` : ""}</p>}
        </div>
      </div>
      <div className="mx-auto flex max-w-[1280px] flex-wrap justify-between gap-3 border-t border-white/10 px-5 py-5 text-[13px] md:px-8">
        <span>© 2026 DIYA TORG. Усі права захищено.</span>
        {legalReady() && <span className="flex flex-wrap gap-4"><Link href="/offer" className="hover:text-white">Публічна оферта</Link><Link href="/privacy" className="hover:text-white">Політика конфіденційності</Link></span>}
      </div>
    </footer>
  );
}
