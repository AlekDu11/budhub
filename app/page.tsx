import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HeroSlider } from "@/components/HeroSlider";
import { ProductCard } from "@/components/ProductCard";
import { PriceListForm } from "@/components/LeadForm";
import { MetalCalc } from "@/components/MetalCalc";
import { CallButton } from "@/components/CallButton";
import { products } from "@/lib/data";
import { companies } from "@/lib/companies";
import { ph, P } from "@/lib/photos";

const by = (s: string) => products.find((p) => p.slug === s)!;
const H2 = ({ children, light = false }: { children: React.ReactNode; light?: boolean }) => (
  <h2 className={`max-w-[24ch] font-display text-[clamp(30px,3.4vw,46px)] font-semibold leading-[1.04] tracking-[-0.03em] ${light ? "text-white" : ""}`}>{children}</h2>
);
const Sec = ({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) => (
  <section id={id} className={`mx-auto max-w-[1280px] scroll-mt-28 px-5 pt-24 md:px-8 ${className}`}>{children}</section>
);
const Ico = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <HeroSlider />

        {/* REGISTRATION OFFER */}
        <section className="bg-leaf text-white">
          <div className="mx-auto grid max-w-[1280px] items-center gap-6 px-5 py-8 md:grid-cols-[auto_1fr_auto] md:gap-10 md:px-8">
            <div className="font-display text-[clamp(44px,5vw,64px)] font-semibold leading-none tracking-[-0.04em]">−10%</div>
            <div>
              <p className="font-display text-[22px] font-semibold leading-tight tracking-[-0.01em]">Зареєструйтесь, і всі ціни для вас стануть на 10% нижчими</p>
              <p className="mt-1.5 text-[16px] text-white/85">Лише телефон та ім'я, 30 секунд. Плюс особистий кабінет, рахунки й статуси замовлень у Telegram.</p>
            </div>
            <Link href="/register" className="w-fit rounded-full bg-white px-7 py-4 text-[16px] font-semibold text-ink hover:bg-paper">Зареєструватися</Link>
          </div>
        </section>

        {/* CATALOG */}
        <Sec id="catalog">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <H2>Каталог</H2>
            <Link href="/catalog" className="text-[16px] font-medium text-temper hover:underline">Усі товари</Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((c) => (
              <Link key={c.id} href={c.href} className="group relative isolate flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[24px] p-6 text-white">
                <Image src={ph(c.hero, 800)} alt="" fill sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(21,24,28,0)_25%,rgba(21,24,28,.88)_80%)]" />
                <h3 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em]">{c.name}</h3>
                <p className="mt-2 line-clamp-2 text-[14.5px] leading-relaxed text-white/80">{c.tagline}</p>
                <span className="mt-4 w-fit rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-ink">Дивитись товари</span>
              </Link>
            ))}
          </div>
        </Sec>

        {/* PROMO */}
        <Sec id="promo">
          <div className="rounded-[32px] bg-straw-soft p-6 md:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="rounded-full bg-straw px-3 py-1 text-[13px] font-semibold text-white">Акції тижня</span>
                <h2 className="mt-4 font-display text-[clamp(28px,3vw,40px)] font-semibold leading-[1.04] tracking-[-0.03em]">Спеціальні ціни до кінця тижня</h2>
              </div>
              <Link href="/promo" className="rounded-full bg-ink px-6 py-3.5 text-[15px] font-semibold text-white hover:bg-temper">Усі акції</Link>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <ProductCard p={by("armatura")} badge="Акція" />
              <ProductCard p={by("motoblok-dyzel")} badge="Хіт сезону" />
              <ProductCard p={by("elektrovelo")} badge="Новинка" />
              <ProductCard p={by("profnastyl")} badge="Акція" />
            </div>
          </div>
        </Sec>

        {/* POPULAR */}
        <Sec>
          <H2>Найчастіше замовляють</H2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {["truba-bezshovna", "balka", "minvata-fasad", "sandvich", "kultyvator", "kvadrocykl", "velo-mtb", "lyst-ocynk"].map((s) => <ProductCard key={s} p={by(s)} />)}
          </div>
        </Sec>

        {/* CLIENTS */}
        <Sec id="clients">
          <H2>Для кого ми працюємо</H2>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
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
        <Sec>
          <div className="grid items-center gap-10 overflow-hidden rounded-[32px] bg-ink p-7 text-white md:p-12 lg:grid-cols-[1.1fr_1fr]">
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
                <span><span className="block text-[15px] font-semibold">3Д БудТорг</span><span className="text-[12.5px] text-graphite">бот</span></span>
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

        {/* SERVICES */}
        <Sec id="services">
          <H2>Послуги</H2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [P.grinding, "Порізка", "В розмір, від одного хлиста, без викупу залишків"],
              [P.welding2, "Плазморіз", "Фігурна різка металу за кресленням"],
              [P.mill, "Гідроріз", "Точна різка без нагріву матеріалу"],
              [P.beamsFrame, "Гнуття", "Гнуття листа і профілю під ваше завдання"],
              [P.welding, "Токарна і фрезерна обробка", "Деталі та вироби за вашими кресленнями"],
              [P.warehouse, "Упакування", "Надійне пакування для будь-якого перевезення"],
              [P.truck, "Доставка", "По Києву та області, по Україні перевізниками"],
            ].map(([img, t, d]) => (
              <article key={t} className="group overflow-hidden rounded-[22px] bg-card">
                <div className="relative aspect-[4/3] overflow-hidden"><Image src={ph(img, 600)} alt="" fill sizes="(min-width:1024px) 300px, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" /></div>
                <div className="p-5">
                  <h3 className="font-display text-[19px] font-semibold tracking-[-0.01em]">{t}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-graphite">{d}</p>
                </div>
              </article>
            ))}
            <div className="flex flex-col justify-between rounded-[22px] bg-temper p-6 text-white">
              <p className="font-display text-[21px] font-semibold leading-tight">Потрібна обробка за кресленням?</p>
              <CallButton topic="Обробка за кресленням" className="mt-6 w-fit rounded-full bg-white px-5 py-3 text-[15px] font-semibold text-ink">Надіслати креслення</CallButton>
            </div>
          </div>
        </Sec>

        {/* HOW WE WORK */}
        <section id="how" className="mt-24 scroll-mt-28 bg-ink py-20 text-white">
          <div className="mx-auto max-w-[1280px] px-5 md:px-8">
            <H2 light>Як ми працюємо</H2>
            <ol className="mt-12 grid gap-10 md:grid-cols-4">
              {[
                ["Заявка", "Кошик на сайті, кошторис файлом, повідомлення в Telegram або дзвінок."],
                ["Рахунок", "Підтверджуємо наявність і надсилаємо рахунок у кабінет і в Telegram. З ПДВ або без."],
                ["Комплектація", "Ріжемо, обробляємо, пакуємо і перевіряємо кожну позицію."],
                ["Доставка", "По Києву й області або по Україні Новою Поштою і САТ. ТТН приходить автоматично."],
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

        {/* CALC */}
        <Sec id="calc">
          <H2>Калькулятор ваги металу</H2>
          <p className="mt-4 max-w-[60ch] text-[17px] text-graphite">Метри в тонни за секунду, разом з вартістю за цінами складу.</p>
          <div className="mt-10"><MetalCalc /></div>
        </Sec>

        {/* CONTACT */}
        <Sec id="contact">
          <div className="grid gap-8 overflow-hidden rounded-[32px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-rule)] md:p-10 lg:grid-cols-[1fr_1fr]">
            <div>
              <H2>Залиште заявку, і ми зв'яжемося з вами</H2>
              <p className="mt-5 max-w-[48ch] text-[17px] leading-relaxed text-graphite">Підберемо товар, порахуємо замовлення і надішлемо рахунок. Прайс надішлемо в месенджер.</p>
              <dl className="mt-8 space-y-4 text-[16px]">
                <div><dt className="text-[14px] text-graphite">Телефон</dt><dd className="tnum font-display text-[22px] font-semibold">+38 (0__) ___-__-__</dd></div>
                <div><dt className="text-[14px] text-graphite">Пошта</dt><dd className="font-medium">[email компанії]</dd></div>
                <div><dt className="text-[14px] text-graphite">Графік</dt><dd className="font-medium">Пн–Пт, 8:00–18:00</dd></div>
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
              ["Що дає реєстрація?", "Знижку 10% на всі товари, особистий кабінет з замовленнями й рахунками і сповіщення в Telegram. Потрібні лише телефон та ім'я."],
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
