import Link from "next/link";
import { Logo } from "./Header";

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-[#C3C8CE]">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr] md:px-8">
        <div>
          <Logo light />
          <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed">Платформа постачання металопрокату, фасадних і будівельних матеріалів від трьох перевірених постачальників.</p>
        </div>
        <div className="text-[15px] leading-8">
          <div className="mb-1 font-medium text-white">Каталог</div>
          <Link href="/catalog?d=metal" className="block hover:text-white">Металопрокат</Link>
          <Link href="/catalog?d=facade" className="block hover:text-white">Фасад і утеплення</Link>
          <Link href="/catalog?d=build" className="block hover:text-white">Покрівля і будматеріали</Link>
        </div>
        <div className="text-[15px] leading-8">
          <div className="mb-1 font-medium text-white">Контакти</div>
          <div className="tnum">+38 (0__) ___-__-__</div>
          <div>[email]</div>
          <div>Пн–Пт, 8:00–18:00</div>
        </div>
        <div>
          <div className="mb-3 text-[15px] font-medium text-white">Написати менеджеру</div>
          <div className="flex flex-wrap gap-2">
            <a href="#" className="rounded-full bg-[#229ED9] px-4 py-2.5 text-[14px] font-medium text-white">Telegram</a>
            <a href="#" className="rounded-full bg-[#7360F2] px-4 py-2.5 text-[14px] font-medium text-white">Viber</a>
            <a href="#" className="rounded-full bg-[#1C8C4E] px-4 py-2.5 text-[14px] font-medium text-white">WhatsApp</a>
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1280px] flex-wrap justify-between gap-3 border-t border-white/10 px-5 py-5 text-[13px] md:px-8">
        <span>© 2026 budhub. Прототип: ціни демонстраційні, фото з Unsplash.</span>
        <Link href="/admin" className="hover:text-white">Вхід для партнерів</Link>
      </div>
    </footer>
  );
}
