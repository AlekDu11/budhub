import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Profile } from "@/components/Profile";
import { HeroSearch } from "@/components/HeroSearch";
import { PriceBoard } from "@/components/PriceBoard";
import { directions, products } from "@/lib/data";

const dirProfile = { metal: "ibeam", facade: "wool", build: "corrugated" } as const;

export default function Home() {
  return (
    <>
      <Header />
      <main>
        {/* HERO */}
        <section className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 pb-16 pt-14 md:grid-cols-[1.15fr_1fr] md:px-8 md:pt-20">
          <div>
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-rule bg-card px-3.5 py-1.5 text-[13.5px] text-graphite">
              <span className="h-2 w-2 rounded-full bg-ok" /> Ціни зведені з прайсів трьох постачальників сьогодні о 09:00
            </p>
            <h1 className="font-display text-[clamp(40px,5.6vw,72px)] font-semibold leading-[0.98] tracking-[-0.035em]">
              Метал, фасад і покрівля. Один прайс замість трьох.
            </h1>
            <p className="mt-6 max-w-[52ch] text-[18px] leading-relaxed text-graphite">
              Шукайте позицію, бачте найкращу ціну серед складів і відправляйте заявку за дві хвилини. Різку, доставку і документи беремо на себе.
            </p>
            <div className="mt-9"><HeroSearch /></div>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[14px] text-graphite">
              <span>Часто шукають:</span>
              {["Арматура А500", "Швелер", "Лист оцинкований", "Сендвіч-панелі"].map((t) => (
                <Link key={t} href={`/catalog?q=${encodeURIComponent(t.split(" ")[0])}`} className="underline decoration-rule underline-offset-4 hover:text-ink hover:decoration-ink">{t}</Link>
              ))}
            </div>
          </div>

          <figure className="relative rounded-[28px] border border-rule bg-card p-6 md:p-8">
            <div className="flex items-start justify-between text-[13px] text-graphite">
              <span>Переріз, М 1:5</span>
              <span>Креслення</span>
            </div>
            <Profile kind="ibeam" animate className="mx-auto my-2 h-auto w-full max-w-[420px] text-ink" />
            <figcaption className="flex flex-wrap items-end justify-between gap-4 border-t border-rule pt-5">
              <div>
                <div className="font-display text-[20px] font-medium tracking-[-0.01em]">Балка двотаврова 20Б1</div>
                <div className="text-[14px] text-graphite">Ст3, 09Г2С, довжина 12 м</div>
              </div>
              <Link href="/product/balka" className="rounded-full border border-ink px-5 py-2.5 text-[14px] font-medium hover:bg-ink hover:text-white">Розміри і ціни</Link>
            </figcaption>
          </figure>
        </section>

        {/* PRICE BOARD */}
        <section className="mx-auto max-w-[1280px] px-5 md:px-8">
          <PriceBoard items={products.filter((p) => ["armatura", "truba-bezshovna", "balka", "shveler", "lyst-ocynk", "minvata-fasad", "sandvich"].includes(p.slug))} />
        </section>

        {/* DIRECTIONS */}
        <section className="mx-auto max-w-[1280px] px-5 pt-28 md:px-8">
          <h2 className="max-w-[18ch] font-display text-[clamp(32px,3.6vw,48px)] font-semibold leading-[1.02] tracking-[-0.03em]">Три напрямки, три склади, одна заявка</h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-[28px] border border-rule bg-rule md:grid-cols-3">
            {directions.map((d) => (
              <Link key={d.id} href={`/catalog?d=${d.id}`} className="group flex flex-col bg-card p-7 hover:bg-[#FBFBFC] md:p-9">
                <Profile kind={dirProfile[d.id]} className="mb-8 h-36 w-full text-ink" />
                <h3 className="font-display text-[24px] font-medium leading-tight tracking-[-0.02em]">{d.title}</h3>
                <p className="mt-3 text-[15.5px] leading-relaxed text-graphite">{d.text}</p>
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {d.categories.map((c) => <span key={c} className="rounded-full bg-paper px-3 py-1 text-[13px]">{c}</span>)}
                </div>
                <span className="mt-8 text-[15px] font-medium text-temper group-hover:underline">Відкрити каталог</span>
              </Link>
            ))}
          </div>
        </section>

        {/* HOW PRICE IS BUILT */}
        <section className="mx-auto grid max-w-[1280px] gap-12 px-5 pt-28 md:grid-cols-[1fr_1.1fr] md:px-8">
          <div>
            <h2 className="max-w-[16ch] font-display text-[clamp(32px,3.6vw,48px)] font-semibold leading-[1.02] tracking-[-0.03em]">Ви бачите найкращу ціну, а не першу-ліпшу</h2>
            <p className="mt-6 max-w-[48ch] text-[17px] leading-relaxed text-graphite">
              Щоранку система завантажує прайси постачальників, зіставляє однакові позиції та показує вам мінімальну ціну з урахуванням наявності на складі у вашому регіоні.
            </p>
          </div>
          <div className="rounded-[28px] border border-rule bg-card p-6 md:p-8">
            <div className="text-[14px] text-graphite">Арматура А500С Ø12, за тонну</div>
            <ul className="mt-5 space-y-3">
              {[["«Схід-Метал»", "33 890", "Харків, 42 т"], ["«Захід-Сталь»", "34 870", "Львів, 18 т"], ["«Дніпро-Прокат»", "32 900", "Дніпро, 64 т"]].map(([n, p, w], i) => (
                <li key={n} className={`flex items-center justify-between rounded-xl px-4 py-3.5 ${i === 2 ? "bg-temper-soft" : "bg-paper"}`}>
                  <span><span className="block text-[15px] font-medium">{n}</span><span className="text-[13px] text-graphite">{w}</span></span>
                  <span className="tnum font-display text-[18px] font-medium">{p} грн</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-center justify-between border-t border-rule pt-5">
              <span className="text-[15px]">Ціна для вас</span>
              <span className="tnum font-display text-[28px] font-semibold tracking-[-0.02em] text-temper">32 900 грн</span>
            </div>
          </div>
        </section>

        {/* STEPS */}
        <section id="how" className="mx-auto max-w-[1280px] px-5 pt-28 md:px-8">
          <h2 className="font-display text-[clamp(32px,3.6vw,48px)] font-semibold leading-[1.02] tracking-[-0.03em]">Від пошуку до об'єкта</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-4">
            {[
              ["Реєстрація", "Телефон або Telegram, 30 секунд. Відкриваються точні ціни і залишки."],
              ["Заявка", "Кошик на сайті або ваш кошторис файлом. Менеджер уточнює деталі в месенджері."],
              ["Рахунок", "Договір, специфікація, рахунок. Постійним клієнтам доступне відтермінування."],
              ["Доставка", "Власний транспорт або Нова Пошта, САТ, Делівері. Статус видно в кабінеті."],
            ].map(([t, d], i) => (
              <li key={t} className="border-t-2 border-ink pt-5">
                <span className="tnum font-display text-[15px] text-graphite">Крок {i + 1}</span>
                <h3 className="mt-2 font-display text-[22px] font-medium tracking-[-0.02em]">{t}</h3>
                <p className="mt-2 text-[15.5px] leading-relaxed text-graphite">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* SERVICES */}
        <section id="services" className="mx-auto max-w-[1280px] px-5 pt-28 md:px-8">
          <div className="grid gap-12 md:grid-cols-[1fr_2fr]">
            <h2 className="max-w-[12ch] font-display text-[clamp(32px,3.6vw,48px)] font-semibold leading-[1.02] tracking-[-0.03em]">Більше, ніж продаж</h2>
            <dl className="grid gap-x-10 sm:grid-cols-2">
              {[
                ["Різка в розмір", "Плазмова, газова, гідроабразивна різка, гільйотина. Продаємо від одного хлиста, без викупу залишків."],
                ["Обробка", "Гнуття, вальцювання, зварювання, виготовлення деталей і конструкцій за кресленнями."],
                ["Покриття", "Оцинкування, анодування, хромування, порошкове фарбування."],
                ["Логістика", "Доставка на об'єкт по всій Україні власним транспортом і перевізниками."],
                ["Умови оплати", "Спеціальні ціни, відтермінування та оплата частинами для постійних партнерів."],
                ["Документи", "Договір, специфікація, накладні, сертифікати якості на кожну партію."],
              ].map(([t, d]) => (
                <div key={t} className="border-t border-rule py-6">
                  <dt className="font-display text-[19px] font-medium tracking-[-0.01em]">{t}</dt>
                  <dd className="mt-2 text-[15.5px] leading-relaxed text-graphite">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-[1280px] px-5 pt-28 md:px-8">
          <div className="grid items-center gap-10 rounded-[32px] bg-temper p-8 text-white md:grid-cols-[1.4fr_1fr] md:p-14">
            <div>
              <h2 className="font-display text-[clamp(30px,3.4vw,46px)] font-semibold leading-[1.02] tracking-[-0.03em]">Є кошторис? Надішліть його, порахуємо все замовлення.</h2>
              <p className="mt-5 max-w-[50ch] text-[17px] leading-relaxed text-white/80">Excel, PDF або фото від руки. Менеджер підбере позиції з наявності, запропонує заміни і надішле рахунок.</p>
            </div>
            <div className="flex flex-col gap-3">
              <Link href="/register" className="rounded-full bg-white px-6 py-4 text-center text-[16px] font-medium text-ink hover:bg-paper">Зареєструватися і надіслати</Link>
              <a href="#" className="rounded-full border border-white/40 px-6 py-4 text-center text-[16px] font-medium hover:bg-white/10">Надіслати в Telegram</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
