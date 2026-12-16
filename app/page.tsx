import type { Metadata } from "next";
import { COMPANY, hasPhone, phoneHref, phoneText } from "@/lib/company";
import Link from "next/link";

export const metadata: Metadata = { alternates: { canonical: "https://www.diyatorg.com/" } };
import Image from "next/image";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HeroSlider } from "@/components/HeroSlider";
import { HomeShop } from "@/components/HomeShop";
import { PriceListForm } from "@/components/LeadForm";
import { CallButton } from "@/components/CallButton";
import { ph, P } from "@/lib/photos";
import { BlogCard } from "@/components/BlogCard";
import { POSTS } from "@/lib/blog";

const H2 = ({ children, light = false }: { children: React.ReactNode; light?: boolean }) => (
  <h2 className={`max-w-[24ch] font-display text-[clamp(26px,3vw,40px)] font-semibold leading-[1.05] tracking-[-0.03em] ${light ? "text-white" : ""}`}>{children}</h2>
);
const Sec = ({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) => (
  <section id={id} className={`mx-auto max-w-[1280px] scroll-mt-32 px-5 pt-16 md:px-8 ${className}`}>{children}</section>
);

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <HeroSlider />

        <HomeShop part="top" />

        {/* REGISTRATION BANNER */}
        <section className="mx-auto max-w-[1280px] px-4 pt-10 md:px-8 md:pt-14">
          <div className="relative isolate grid items-center gap-4 overflow-hidden rounded-[22px] bg-leaf p-5 md:gap-6 md:rounded-[28px] md:p-7 text-white md:grid-cols-[auto_1fr_auto] md:gap-10 md:p-10">
            <Image src={ph(P.warehouse, 1400)} alt="" fill sizes="1280px" className="-z-10 object-cover opacity-20 mix-blend-luminosity" />
            <div className="font-display text-[clamp(40px,6vw,84px)] font-semibold leading-none tracking-[-0.05em]">Опт</div>
            <div>
              <p className="font-display text-[clamp(22px,2.2vw,28px)] font-semibold leading-tight tracking-[-0.02em]">Ви підприємець? Отримайте індивідуальні оптові ціни</p>
              <p className="mt-2 text-[16px] text-white/85">Реєстрація за 30 секунд — менеджер підбере ціни під ваші обсяги. Рахунки з ПДВ, кабінет і статуси замовлень у Telegram.</p>
            </div>
            <Link href="/register?b2b=1" className="w-fit rounded-xl bg-white px-7 py-4 text-[16px] font-semibold text-leaf hover:bg-paper">Отримати оптові ціни</Link>
          </div>
        </section>

        <HomeShop part="bottom" />

        {/* ADVICE / BLOG */}
        <section className="mx-auto max-w-[1280px] px-4 pt-10 md:px-8 md:pt-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-[clamp(24px,2.6vw,32px)] font-semibold tracking-[-0.025em]">Поради, як обрати техніку</h2>
              <p className="mt-1 text-[14.5px] text-graphite">Розрахунки, таблиці і поради з безпеки — простими словами</p>
            </div>
            <Link href="/blog" className="text-[15px] font-semibold text-temper hover:underline">Усі поради</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{POSTS.slice(0, 3).map((p) => <BlogCard key={p.slug} p={p} />)}</div>
        </section>

        {/* SERVICES as banners */}
        <Sec id="services" className="hidden md:block">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <H2>Послуги</H2>
            <CallButton topic="Послуги" className="text-[15px] font-semibold text-temper hover:underline">Замовити розрахунок</CallButton>
          </div>
          <div className="mt-6 grid auto-rows-[200px] gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [P.welding2, "Плазморіз", "Фігурна різка за кресленням", "lg:col-span-2 lg:row-span-2"],
              [P.grinding, "Порізка в розмір", "Від одного хлиста", ""],
              [P.mill, "Гідроріз", "Без нагріву матеріалу", ""],
              [P.beamsFrame, "Гнуття", "Лист і профіль", ""],
              [P.welding, "Токарна і фрезерна", "Деталі за кресленнями", ""],
              [P.warehouse, "Упакування", "Для будь-якого перевезення", ""],
              [P.truck, "Доставка", "Київ, область, Україна", ""],
            ].map(([img, t, d, span]) => (
              <CallButton key={t} topic={t} className={`group relative isolate flex flex-col justify-end overflow-hidden rounded-[22px] p-5 text-left text-white ${span}`}>
                <Image src={ph(img, 900)} alt="" fill sizes="(min-width:1024px) 600px, 50vw" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_35%,rgba(14,17,22,.88))]" />
                <span className={`font-display font-semibold leading-tight ${span ? "text-[30px]" : "text-[20px]"}`}>{t}</span>
                <span className="mt-1 text-[14px] text-white/80">{d}</span>
              </CallButton>
            ))}
          </div>
        </Sec>

        {/* CLIENTS */}
        <Sec id="clients" className="hidden md:block">
          <H2>Для кого ми працюємо</H2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[
              [P.warehouse, "Магазини і підприємці", "Купуєте для перепродажу? Оптові ціни, регулярні поставки, прайс у Telegram і менеджер на зв'язку."],
              [P.welding, "Виробництва", "Метал під ваші вироби з порізкою, гнуттям, токарною і фрезерною обробкою, плазмо- і гідрорізкою."],
              [P.frameWorker, "Прораби і будівельники", "Надішліть кошторис — порахуємо все одним рахунком і привеземо на об'єкт."],
              [P.truck, "Військові частини і держзакупівлі", "Робота з ПДВ, повний пакет документів, швидка комерційна пропозиція під закупівлю."],
            ].map(([img, t, d]) => (
              <article key={t} className="grid overflow-hidden rounded-[24px] border border-rule bg-card sm:grid-cols-[200px_1fr]">
                <div className="relative aspect-[16/9] sm:aspect-auto"><Image src={ph(img, 500)} alt="" fill sizes="(min-width:640px) 200px, 100vw" className="object-cover" /></div>
                <div className="p-6">
                  <h3 className="font-display text-[21px] font-semibold tracking-[-0.01em]">{t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-graphite">{d}</p>
                  <CallButton topic={t} className="mt-4 text-[15px] font-semibold text-temper hover:underline">Отримати пропозицію</CallButton>
                </div>
              </article>
            ))}
          </div>
        </Sec>

        {/* TELEGRAM */}
        <Sec className="hidden md:block">
          <div className="grid items-center gap-10 overflow-hidden rounded-[28px] bg-ink p-7 text-white md:p-12 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <span className="rounded-full bg-[#229ED9] px-3 py-1 text-[13px] font-semibold">Telegram-бот</span>
              <h2 className="mt-5 font-display text-[clamp(30px,3.4vw,44px)] font-semibold leading-[1.04] tracking-[-0.03em]">Усе про ваші замовлення в Telegram</h2>
              <ul className="mt-6 space-y-3 text-[16px] text-white/85">
                {["Статуси замовлень і нові рахунки", "Актуальний прайс одним повідомленням", "Акції та новинки по ваших напрямках", "Швидке замовлення прямо з чату"].map((t) => (
                  <li key={t} className="flex gap-3"><span className="mt-2 h-2 w-2 flex-none rounded-full bg-[#4ADE80]" />{t}</li>
                ))}
              </ul>
              <Link href="/register" className="mt-8 inline-block rounded-full bg-[#229ED9] px-7 py-4 text-[16px] font-semibold text-white hover:brightness-110">Зареєструватися і підключити</Link>
            </div>
            <div className="mx-auto w-full max-w-[340px] rounded-[28px] bg-[#E6EBEE] p-4 text-ink">
              <div className="mb-3 flex items-center gap-3 border-b border-black/10 pb-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-temper font-display text-[15px] font-semibold text-white">3Д</span>
                <span><span className="block text-[15px] font-semibold">DIYA TORG</span><span className="text-[12.5px] text-graphite">бот</span></span>
              </div>
              <div className="space-y-2.5 text-[14px] leading-snug">
                <p className="max-w-[90%] rounded-2xl rounded-tl-md bg-white p-3">Рахунок №1042 на 138 180 грн готовий. Оплатити до 10.12.</p>
                <p className="max-w-[90%] rounded-2xl rounded-tl-md bg-white p-3">Замовлення №1039 відвантажено. ТТН Нової Пошти: 2045 0000 0000.</p>
                <p className="max-w-[90%] rounded-2xl rounded-tl-md bg-white p-3">Акція тижня: мотоблоки дизельні. Для вас ціна ще на 10% нижча.</p>
                <p className="ml-auto max-w-[70%] rounded-2xl rounded-tr-md bg-[#D9FDD3] p-3 text-right">Надішліть прайс на метал</p>
              </div>
            </div>
          </div>
        </Sec>

        {/* HOW WE WORK */}
        <section id="delivery" className="mt-16 hidden scroll-mt-28 bg-ink py-20 text-white md:block">
          <div className="mx-auto max-w-[1280px] px-5 md:px-8">
            <H2 light>Як ми працюємо</H2>
            <ol className="mt-12 grid gap-10 md:grid-cols-4">
              {[
                ["Заявка", "Кошик на сайті, кошторис файлом, повідомлення в Telegram або дзвінок."],
                ["Рахунок", "Підтверджуємо наявність і надсилаємо рахунок у кабінет і в Telegram. З ПДВ або без."],
                ["Комплектація", "Ріжемо, обробляємо, пакуємо і перевіряємо кожну позицію."],
                ["Доставка", "Новою Поштою по Україні, по Києву й області — власним транспортом. ТТН приходить автоматично."],
              ].map(([t, d], i) => (
                <li key={t} className="relative">
                  <span className="tnum grid h-14 w-14 place-items-center rounded-full bg-temper font-display text-[20px] font-semibold">{i + 1}</span>
                  {i < 3 && <span className="absolute left-16 right-0 top-7 hidden border-t border-dashed border-white/30 md:block" aria-hidden="true" />}
                  <h3 className="mt-6 font-display text-[22px] font-semibold tracking-[-0.02em]">{t}</h3>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-white/70">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* CONTACT */}
        <Sec id="contact">
          <div className="grid gap-8 overflow-hidden rounded-[32px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-rule)] md:p-10 lg:grid-cols-[1fr_1fr]">
            <div>
              <H2>Залиште заявку, і ми зв'яжемося з вами</H2>
              <p className="mt-5 max-w-[48ch] text-[17px] leading-relaxed text-graphite">Підберемо товар, порахуємо замовлення і надішлемо рахунок. Прайс надішлемо в месенджер.</p>
              <dl className="mt-8 space-y-4 text-[16px]">
                {hasPhone() && <div><dt className="text-[14px] text-graphite">Телефон</dt><dd className="tnum font-display text-[22px] font-semibold"><a href={phoneHref()}>{phoneText()}</a></dd></div>}
                {COMPANY.email && <div><dt className="text-[14px] text-graphite">Пошта</dt><dd className="font-medium"><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></dd></div>}
                {COMPANY.hours && <div><dt className="text-[14px] text-graphite">Графік</dt><dd className="font-medium">{COMPANY.hours}</dd></div>}
                <div><dt className="text-[14px] text-graphite">Відповідаємо</dt><dd className="font-medium">Менеджер передзвонить у робочий час</dd></div>
              </dl>
            </div>
            <div className="rounded-[24px] bg-paper p-6 md:p-8">
              <p className="font-display text-[22px] font-semibold tracking-[-0.02em]">Отримайте прайс на сьогодні</p>
              <div className="mt-5"><PriceListForm /></div>
            </div>
          </div>
        </Sec>

        {/* FAQ */}
        <Sec className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <H2>Часті питання</H2>
          <div className="divide-y divide-rule border-y border-rule">
            {[
              ["Що дає реєстрація?", "Для підприємців — індивідуальні оптові ціни від менеджера, а для всіх — особистий кабінет з замовленнями й рахунками і сповіщення в Telegram. Потрібні лише телефон та ім'я."],
              ["Ви продаєте оптом чи в роздріб?", "І так, і так. Для магазинів і постійних клієнтів менеджер може призначити оптову ціну."],
              ["Чи продаєте невеликі обсяги металу?", "Так. Продаємо від одного хлиста чи листа і ріжемо в потрібний розмір."],
              ["Як оплатити?", "За рахунком, з ПДВ або без ПДВ. Рахунок приходить у кабінет і в Telegram."],
              ["Як доставляєте?", "По Києву й області, а також по всій Україні Новою Поштою, САТ та іншими перевізниками."],
            ].map(([q, a], i) => (
              <details key={q} className="group py-5" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-[19px] font-medium tracking-[-0.01em]">
                  {q}
                  <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-card text-[20px] transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 max-w-[64ch] text-[16px] leading-relaxed text-graphite">{a}</p>
              </details>
            ))}
          </div>
        </Sec>
      </main>
      <Footer />
    </>
  );
}
