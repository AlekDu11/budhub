import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HeroSlider } from "@/components/HeroSlider";
import { ProductCard } from "@/components/ProductCard";
import { PriceListForm } from "@/components/LeadForm";
import { MetalCalc } from "@/components/MetalCalc";
import { CallButton } from "@/components/CallButton";
import { directions, products } from "@/lib/data";
import { companies } from "@/lib/companies";
import { ph, P } from "@/lib/photos";

const by = (s: string) => products.find((p) => p.slug === s)!;
const H2 = ({ children, light = false }: { children: React.ReactNode; light?: boolean }) => (
  <h2 className={`max-w-[22ch] font-display text-[clamp(30px,3.4vw,46px)] font-semibold leading-[1.04] tracking-[-0.03em] ${light ? "text-white" : ""}`}>{children}</h2>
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
        <section className="bg-temper text-white">
          <div className="mx-auto grid max-w-[1280px] items-center gap-6 px-5 py-8 md:grid-cols-[auto_1fr_auto] md:gap-10 md:px-8">
            <div className="font-display text-[clamp(44px,5vw,64px)] font-semibold leading-none tracking-[-0.04em]">−3%</div>
            <div>
              <p className="font-display text-[22px] font-semibold leading-tight tracking-[-0.01em]">Знижка на перше замовлення за реєстрацію</p>
              <p className="mt-1.5 text-[16px] text-white/80">Плюс точні ціни, залишки на складі й особистий кабінет із вашими замовленнями. Реєстрація займає 30 секунд.</p>
            </div>
            <Link href="/register" className="w-fit rounded-full bg-white px-7 py-4 text-[16px] font-semibold text-ink hover:bg-paper">Зареєструватися і отримати знижку</Link>
          </div>
        </section>

        {/* PRODUCTS */}
        <Sec id="products">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <H2>Наша продукція</H2>
            <Link href="/catalog" className="text-[16px] font-medium text-temper hover:underline">Весь каталог</Link>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {companies.map((c) => {
              const d = directions.find((x) => x.id === c.id)!;
              return (
                <Link key={c.id} href={c.href} className="group relative isolate flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[28px] p-7 text-white">
                  <Image src={ph(c.hero, 900)} alt="" fill sizes="(min-width:1024px) 400px, 100vw" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                  <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(21,24,28,0)_15%,rgba(21,24,28,.9)_75%)]" />
                  <h3 className="font-display text-[28px] font-semibold leading-tight tracking-[-0.02em]">{c.direction}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/80">{c.tagline}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {d.categories.map((x) => <li key={x} className="rounded-full px-3 py-1 text-[13px] backdrop-blur" style={{ background: "rgba(255,255,255,.15)" }}>{x}</li>)}
                  </ul>
                  <span className="mt-6 w-fit rounded-full bg-white px-5 py-3 text-[15px] font-semibold text-ink">Детальніше</span>
                </Link>
              );
            })}
          </div>

          <h3 className="mt-16 font-display text-[24px] font-semibold tracking-[-0.02em]">Найчастіше замовляють</h3>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {["armatura", "truba-bezshovna", "balka", "lyst-ocynk", "minvata-fasad", "eps-fasad", "profnastyl", "sandvich"].map((s, i) => (
              <ProductCard key={s} p={by(s)} badge={i === 0 ? "Акція −5%" : i === 6 ? "Акція −7%" : undefined} />
            ))}
          </div>
        </Sec>

        {/* ABOUT */}
        <Sec id="about">
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <H2>Про нашу компанію</H2>
              <div className="mt-6 max-w-[58ch] space-y-4 text-[17px] leading-relaxed text-graphite">
                <p>[Назва компанії] постачає металопрокат, фасадні та будівельні матеріали для забудовників, виробництв і приватних замовників.</p>
                <p>Тут 2–3 речення про історію компанії: з якого року працюєте, де розташовані склади, з якими виробниками співпрацюєте.</p>
                <p>І про головне для клієнта: допомагаємо підібрати матеріали, швидко відвантажуємо і привозимо на об'єкт з усіма документами.</p>
              </div>
              <CallButton topic="Консультація" className="mt-8 rounded-full bg-ink px-7 py-4 text-[16px] font-semibold text-white hover:bg-temper">Отримати консультацію</CallButton>
            </div>
            <div className="relative aspect-[4/3.4] overflow-hidden rounded-[28px]">
              <Image src={ph(P.warehouse, 1100)} alt="Склад компанії" fill sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />
              <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-4 py-2 text-[13.5px] font-medium backdrop-blur">Тут буде фото вашого складу</span>
            </div>
          </div>
          <dl className="mt-14 grid gap-px overflow-hidden rounded-[24px] border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-4">
            {[["[N]+", "задоволених клієнтів"], ["[N]", "років на ринку"], ["[N]+", "найменувань товару"], ["[N] т", "продано за рік"]].map(([v, l]) => (
              <div key={l} className="bg-card p-7">
                <dt className="sr-only">{l}</dt>
                <dd className="tnum font-display text-[44px] font-semibold leading-none tracking-[-0.03em] text-temper">{v}</dd>
                <dd className="mt-2 text-[15px] text-graphite">{l}</dd>
              </div>
            ))}
          </dl>
        </Sec>

        {/* SERVICES */}
        <Sec id="services">
          <H2>Послуги</H2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              [P.grinding, "Різка в розмір", "Плазмова, газова, гідроабразивна різка, гільйотина. Продаємо від одного хлиста."],
              [P.welding, "Механічна обробка", "Гнуття, вальцювання, зварювальні роботи, вироби за кресленнями замовника."],
              [P.coilsDark, "Захисне покриття", "Оцинкування, хромування, анодування, порошкове фарбування."],
              [P.facadeNet, "Розрахунок матеріалів", "Порахуємо утеплення, фасадні системи й покрівлю по площі вашого об'єкта."],
              [P.truck, "Доставка на об'єкт", "Власним транспортом і перевізниками: Нова Пошта, САТ, Делівері."],
              [P.crew, "Відтермінування платежу", "Спеціальні ціни, відтермінування та оплата частинами для постійних клієнтів."],
            ].map(([img, t, d]) => (
              <article key={t} className="group overflow-hidden rounded-[22px] bg-card">
                <div className="relative aspect-[16/10] overflow-hidden"><Image src={ph(img, 700)} alt="" fill sizes="(min-width:1024px) 400px, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" /></div>
                <div className="p-6">
                  <h3 className="font-display text-[20px] font-semibold tracking-[-0.01em]">{t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-graphite">{d}</p>
                </div>
              </article>
            ))}
          </div>
        </Sec>

        {/* TRUST */}
        <Sec id="trust">
          <H2>Чому нам довіряють</H2>
          <div className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["M17 20c0-2.8-2.2-5-5-5s-5 2.2-5 5M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8", "Команда", "Фахівці з досвідом допоможуть підібрати матеріали і проведуть замовлення від заявки до відвантаження."],
              ["M4 7h16M4 12h16M4 17h10", "Асортимент", "Метал, фасадні та будівельні матеріали в одному місці. Асортимент постійно оновлюється."],
              ["M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z", "Надійність", "Договір, специфікація, рахунок, накладні й сертифікати якості до кожного замовлення."],
              ["M9 12l2 2 4-4M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18", "Якість", "Продукція відповідає стандартам і має сертифікати якості виробників."],
              ["M12 8v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18", "Швидкість", "Відвантаження з наявності та доставка по всій Україні у погоджені терміни."],
              ["M20 12v7H4v-7M2 8h20v4H2zM12 8v13M12 8c-2-4-6-4-6-1s4 1 6 1c2 0 6 2 6-1s-4-3-6 1", "Вигідні умови", "Знижки постійним клієнтам, відтермінування платежу, ціни, що оновлюються щодня."],
            ].map(([d, t, text]) => (
              <div key={t} className="flex gap-5">
                <span className="grid h-14 w-14 flex-none place-items-center rounded-2xl bg-temper-soft text-temper"><Ico d={d} /></span>
                <div>
                  <h3 className="font-display text-[20px] font-semibold tracking-[-0.01em]">{t}</h3>
                  <p className="mt-1.5 text-[15.5px] leading-relaxed text-graphite">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </Sec>

        {/* HOW WE WORK */}
        <section id="how" className="mt-24 scroll-mt-28 bg-ink py-20 text-white">
          <div className="mx-auto max-w-[1280px] px-5 md:px-8">
            <H2 light>Як ми працюємо</H2>
            <ol className="mt-12 grid gap-10 md:grid-cols-4">
              {[
                ["Заявка", "Залиште заявку на сайті, надішліть кошторис або напишіть у месенджер. Отримаєте комерційну пропозицію або рахунок."],
                ["Договір", "Для гарантії ваших прав укладаємо договір і специфікацію."],
                ["Комплектація", "Ріжемо в розмір, комплектуємо і перевіряємо кожну позицію перед відвантаженням."],
                ["Доставка", "Привозимо на об'єкт власним транспортом або перевізниками. Статус видно в кабінеті."],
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
          <p className="mt-4 max-w-[60ch] text-[17px] text-graphite">Метри в тонни за секунду. Вартість за цінами складу відкривається після реєстрації.</p>
          <div className="mt-10"><MetalCalc /></div>
        </Sec>

        {/* TEAM */}
        <Sec id="team">
          <H2>Команда фахівців</H2>
          <p className="mt-4 max-w-[60ch] text-[17px] text-graphite">За кожним напрямком закріплений менеджер, який веде ваше замовлення від заявки до доставки.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[["Керівник компанії", "Загальні питання і співпраця"], ["Менеджер з металопрокату", "Метал, різка й обробка"], ["Менеджер з фасадних систем", "Утеплення і фасади"], ["Менеджер з будматеріалів", "Покрівля, панелі, метизи"]].map(([role, area]) => (
              <article key={role} className="rounded-[22px] border border-rule bg-card p-6">
                <div className="grid aspect-square w-full place-items-center rounded-2xl bg-paper text-mist">
                  <svg viewBox="0 0 24 24" className="h-16 w-16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4.5 4.2-7 8-7s7 2.5 8 7" /></svg>
                </div>
                <h3 className="mt-5 font-display text-[19px] font-semibold">[Ім'я Прізвище]</h3>
                <p className="text-[14.5px] font-medium text-temper">{role}</p>
                <p className="mt-1 text-[14px] text-graphite">{area}</p>
                <div className="mt-4 grid grid-cols-2 gap-2 text-center text-[13.5px] font-medium">
                  <a href="tel:+380000000000" className="rounded-xl bg-paper py-2.5 hover:bg-rule-soft">Подзвонити</a>
                  <a href="#" className="rounded-xl bg-[#229ED9] py-2.5 text-white">Telegram</a>
                </div>
              </article>
            ))}
          </div>
        </Sec>

        {/* REVIEWS */}
        <Sec id="reviews">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <H2>Відгуки наших клієнтів</H2>
            <span className="rounded-full bg-straw-soft px-4 py-2 text-[14px] text-[#5B4A24]">Тут будуть реальні відгуки ваших клієнтів</span>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {["Металопрокат", "Фасади та утеплення", "Будматеріали"].map((t) => (
              <figure key={t} className="flex flex-col rounded-[22px] border border-rule bg-card p-7">
                <div className="flex gap-1 text-straw" aria-label="Оцінка 5 з 5">
                  {[0, 1, 2, 3, 4].map((k) => <svg key={k} viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="m10 1.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.9z" /></svg>)}
                </div>
                <blockquote className="mt-5 text-[16px] leading-relaxed text-graphite">[Текст відгуку клієнта: 2–3 речення про швидкість відвантаження, якість товару і роботу менеджера.]</blockquote>
                <figcaption className="flex items-center gap-3 border-t border-rule pt-5" style={{ marginTop: "auto", paddingTop: 20 }}>
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-paper font-display font-semibold text-graphite">К</span>
                  <span><span className="block font-medium">[Ім'я клієнта]</span><span className="text-[13.5px] text-graphite">[Посада, компанія], {t.toLowerCase()}</span></span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Sec>

        {/* PARTNERS */}
        <Sec id="partners">
          <H2>Наші партнери</H2>
          <p className="mt-4 max-w-[60ch] text-[17px] text-graphite">Виробники та компанії, з якими ми працюємо.</p>
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: 12 }).map((_, k) => (
              <li key={k} className="grid h-24 place-items-center rounded-2xl border border-dashed border-mist bg-card text-[14px] font-medium text-mist">Логотип партнера</li>
            ))}
          </ul>
        </Sec>

        {/* CONTACT */}
        <Sec id="contact">
          <div className="grid gap-8 overflow-hidden rounded-[32px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-rule)] md:p-10 lg:grid-cols-[1fr_1fr]">
            <div>
              <H2>Розмістіть замовлення, і ми зв'яжемося з вами</H2>
              <p className="mt-5 max-w-[48ch] text-[17px] leading-relaxed text-graphite">Допоможемо купити за найкращою ціною і проконсультуємо з усіх питань. Надішлемо прайс у месенджер і закріпимо знижку 3% на перше замовлення.</p>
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
              ["Що дає реєстрація?", "Знижку 3% на перше замовлення, точні ціни й залишки на складі, особистий кабінет з історією замовлень і рахунками. Це безкоштовно і займає 30 секунд."],
              ["Чи продаєте невеликі обсяги?", "Так. Продаємо від одного хлиста чи листа і ріжемо в потрібний розмір, без вимоги викупати залишки."],
              ["Як оплатити?", "Безготівково з ПДВ або без ПДВ за рахунком. Для постійних клієнтів доступне відтермінування платежу."],
              ["Як швидко доставите?", "Залежить від складу і регіону. Термін менеджер називає разом з рахунком, а статус замовлення видно в особистому кабінеті."],
              ["Які документи отримаю?", "Договір, специфікацію, рахунок, видаткові накладні та сертифікати якості на партію."],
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
