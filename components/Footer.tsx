import Link from "@/components/L";
import { CallButton } from "./CallButton";
import { COMPANY, hasPhone, phoneHref, phoneText, legalReady } from "@/lib/company";
import { Logo } from "./Header";
import { techCats, techHref } from "@/lib/tech";
import { T } from "@/components/T";

const info = [["/about", "Про компанію"], ["/delivery", "Доставка і оплата"], ["/returns", "Повернення і обмін"], ["/service", "Сервіс і гарантія"], ["/promo", "Акції"], ["/new", "Новинки"], ["/blog", "Поради"], ["/contacts", "Контакти"]];

export function Footer() {
  return (
    <footer className="tg-hide mt-16 bg-ink pb-16 text-[#C3C8CE] md:mt-24 md:pb-0">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 sm:grid-cols-2 md:px-8 lg:grid-cols-[1.3fr_1fr_1fr_1.1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed"><T>Мото-, вело- та електротранспорт, агро- і садова техніка, генератори і насоси з наявності. Доставка по всій Україні.</T></p>
        </div>
        <nav className="text-[15px] leading-8" aria-label="Каталог">
          <div className="mb-1 font-semibold text-white"><T>Каталог</T></div>
          {techCats.map((c) => <Link key={c.id} href={techHref(c.id)} className="block hover:text-white"><T>{c.name}</T></Link>)}
        </nav>
        <nav className="text-[15px] leading-8" aria-label="Покупцям">
          <div className="mb-1 font-semibold text-white"><T>Покупцям</T></div>
          {info.map(([h, t]) => <Link key={h} href={h} className="block hover:text-white"><T>{t}</T></Link>)}
        </nav>
        <div>
          <div className="mb-2 text-[15px] font-semibold text-white"><T>Контакти</T></div>
          {hasPhone() && <a href={phoneHref()} className="tnum block font-display text-[20px] font-semibold text-white">{phoneText()}</a>}
          {COMPANY.email && <a href={`mailto:${COMPANY.email}`} className="mt-1 block text-[15px] hover:text-white">{COMPANY.email}</a>}
          {COMPANY.hours && <p className="mt-1 text-[14px]">{COMPANY.hours}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <CallButton topic="З підвалу сайту" className="rounded-full bg-temper px-4 py-2.5 text-[14px] font-medium text-white"><T>Замовити дзвінок</T></CallButton>
            {COMPANY.telegram && <a href={COMPANY.telegram} className="rounded-full bg-[#229ED9] px-4 py-2.5 text-[14px] font-medium text-white">Telegram</a>}
            {COMPANY.viber && <a href={COMPANY.viber} className="rounded-full bg-[#7360F2] px-4 py-2.5 text-[14px] font-medium text-white">Viber</a>}
          </div>
          <div className="mt-3 flex gap-2" aria-label="Ми в соцмережах">
            <a href={COMPANY.instagram} target="_blank" rel="noopener" aria-label="Instagram DIYA TORG" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
            </a>
            <a href={COMPANY.facebook} target="_blank" rel="noopener" aria-label="Facebook DIYA TORG" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.9v3h2.6V21h3z" /></svg>
            </a>
          </div>
          {COMPANY.legalName && <p className="mt-4 text-[12.5px] leading-relaxed text-white/60">{COMPANY.legalName}{COMPANY.edrpou ? <>, <T>ЄДРПОУ</T> {COMPANY.edrpou}</> : ""}{COMPANY.legalAddress && <><br /><T>{COMPANY.legalAddress}</T></>}</p>}
        </div>
      </div>
      <div className="mx-auto flex max-w-[1280px] flex-wrap justify-between gap-3 border-t border-white/10 px-5 py-5 text-[13px] md:px-8">
        <span>© 2026–{new Date().getFullYear()} DIYA TORG. <T>Усі права захищено.</T></span>
        {legalReady() && <span className="flex flex-wrap gap-4"><Link href="/offer" className="hover:text-white"><T>Публічна оферта</T></Link><Link href="/privacy" className="hover:text-white"><T>Політика конфіденційності</T></Link></span>}
      </div>
    </footer>
  );
}
