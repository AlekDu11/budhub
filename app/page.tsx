import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { PriceListForm, EstimateForm } from "@/components/LeadForm";
import { MetalCalc } from "@/components/MetalCalc";
import { CallButton } from "@/components/CallButton";
import { Price } from "@/components/Price";
import { directions, products, minPrice } from "@/lib/data";
import { ph, P } from "@/lib/photos";

const by = (s: string) => products.find((p) => p.slug === s)!;
const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="max-w-[22ch] font-display text-[clamp(30px,3.4vw,46px)] font-semibold leading-[1.04] tracking-[-0.03em]">{children}</h2>
);
const Check = () => (
  <svg viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 flex-none text-[#9DB0FF]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m4 10 4 4 8-9" /></svg>
);

export default function Home() {
  return (
    <>
      <Header />
      <main>
        {/* HERO */}
        <section className="relative isolate overflow-hidden bg-ink text-white">
          <Image src={ph(P.bars, 2000)} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-55" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(21,24,28,.92)_0%,rgba(21,24,28,.75)_45%,rgba(21,24,28,.35)_100%)]" />
          <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 py-14 md:px-8 lg:grid-cols-[1.25fr_1fr] lg:py-24">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[14px] text-white/85 backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-[#4ADE80]" /> Ціни і наявність оновлено сьогодні о 09:00
              </p>
              <h1 className="mt-6 font-display text-[clamp(38px,5.4vw,70px)] font-semibold leading-[1] tracking-[-0.035em]">
                Метал, фасад і покрівля з наявності за цінами складу
              </h1>
              <p className="mt-6 max-w-[54ch] text-[18px] leading-relaxed text-white/80">
                Три постачальники в одному каталозі. Порівнюємо ціни на складах і пропонуємо вам найнижчу, ріжемо в розмір і привозимо на об'єкт.
              </p>
              <ul className="mt-7 grid max-w-[600px] gap-3 text-[16px] sm:grid-cols-2">
                {["Найкраща ціна з трьох складів", "Різка й обробка в розмір", "Документи з ПДВ і сертифікати", "Доставка по всій Україні"].map((t) => (
                  <li key={t} className="flex gap-2.5"><Check />{t}</li>
                ))}
              </ul>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/catalog" className="rounded-full bg-white px-7 py-4 text-[16px] font-semibold text-ink hover:bg-paper">Перейти в каталог</Link>
                <CallButton className="rounded-full border border-white/40 px-7 py-4 text-[16px] font-medium hover:bg-white/10">Замовити дзвінок</CallButton>
              </div>
            </div>
            <div className="rounded-[28px] bg-card p-6 text-ink shadow-2xl md:p-8">
              <p className="font-display text-[24px] font-semibold leading-tight tracking-[-0.02em]">Отримайте прайс на сьогодні</p>
              <p className="mt-2 text-[15px] text-graphite">Надішлемо в месенджер і закріпимо знижку 3% на перше замовлення.</p>
              <div className="mt-6"><PriceListForm /></div>
            </div>
          </div>
        </section>

        {/* TRUST */}
        <section className="border-b border-rule bg-card">
          <ul className="mx-auto grid max-w-[1280px] gap-6 px-5 py-8 sm:grid-cols-2 md:px-8 lg:grid-cols-4">
            {[
              ["Один каталог", "металопрокату, фасадних і покрівельних матеріалів від трьох постачальників"],
              ["Ціна з трьох складів", "система щоранку зводить прайси й показує мінімальну"],
              ["Оплата як зручно", "з ПДВ і без, відтермінування для постійних клієнтів"],
              ["Свій менеджер", "відповідає в Telegram і Viber, а не через форму на сайті"],
            ].map(([t, d]) => (
              <li key={t}>
                <div className="font-display text-[18px] font-semibold tracking-[-0.01em]">{t}</div>
                <div className="mt-1 text-[14.5px] leading-snug text-graphite">{d}</div>
              </li>
            ))}
          </ul>
        </section>

        {/* DIRECTIONS */}
        <section className="mx-auto max-w-[1280px] px-5 pt-20 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <H2>Що ми постачаємо</H2>
            <Link href="/catalog" className="text-[16px] font-medium text-temper hover:underline">Весь каталог</Link>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {directions.map((d) => {
              const list = products.filter((p) => p.direction === d.id && p.unit !== "шт");
              const cheapest = list.reduce((a, b) => (minPrice(b) < minPrice(a) ? b : a));
              return (
                <Link key={d.id} href={`/catalog?d=${d.id}`} className="group relative isolate flex min-h-[460px] flex-col justify-end overflow-hidden rounded-[28px] p-7 text-white">
                  <Image src={ph(d.photo, 900)} alt="" fill sizes="(min-width:1024px) 400px, 100vw" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                  <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(21,24,28,0)_20%,rgba(21,24,28,.88)_75%)]" />
                  <h3 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em]">{d.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/80">{d.text}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {d.categories.slice(0, 5).map((c) => <span key={c} className="rounded-full bg-white/15 px-3 py-1 text-[13px] backdrop-blur">{c}</span>)}
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-5">
                    <span className="text-white [&_*]:!text-white"><Price value={minPrice(cheapest)} unit={cheapest.unit} size="sm" from plain /></span>
                    <span className="rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-ink">Дивитись</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* PROMO */}
        <section className="mx-auto max-w-[1280px] px-5 pt-24 md:px-8">
          <div className="grid gap-8 rounded-[32px] bg-straw-soft p-6 md:p-10 lg:grid-cols-[1fr_2.2fr]">
            <div className="flex flex-col">
              <span className="w-fit rounded-full bg-straw px-3 py-1 text-[13px] font-semibold text-white">Акція до 5 грудня</span>
              <h2 className="mt-4 font-display text-[clamp(28px,3vw,40px)] font-semibold leading-[1.04] tracking-[-0.03em]">Пропозиції тижня</h2>
              <p className="mt-3 text-[16px] leading-relaxed text-[#5B4A24]">Знижка діє для зареєстрованих клієнтів. Кількість обмежена залишком на складі.</p>
              <Link href="/register" className="mt-6 w-fit rounded-full bg-ink px-6 py-3.5 text-[15px] font-semibold text-white hover:bg-temper lg:mt-auto">Побачити ціни акції</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <ProductCard p={by("armatura")} badge="−5%" />
              <ProductCard p={by("profnastyl")} badge="−7%" />
              <ProductCard p={by("minvata-fasad")} badge="Хіт сезону" />
            </div>
          </div>
        </section>

        {/* POPULAR */}
        <section className="mx-auto max-w-[1280px] px-5 pt-24 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <H2>Найчастіше замовляють</H2>
            <Link href="/catalog" className="text-[16px] font-medium text-temper hover:underline">Усі товари</Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {["truba-bezshovna", "balka", "shveler", "lyst-ocynk", "kutnyk", "sandvich", "metalocherepytsia", "eps-fasad"].map((s) => <ProductCard key={s} p={by(s)} />)}
          </div>
        </section>

        {/* CALC */}
        <section id="calc" className="mx-auto max-w-[1280px] scroll-mt-28 px-5 pt-24 md:px-8">
          <H2>Порахуйте вагу і вартість металу</H2>
          <p className="mt-4 max-w-[60ch] text-[17px] text-graphite">Метри в тонни за секунду. Вартість за цінами складу відкривається після реєстрації.</p>
          <div className="mt-10"><MetalCalc /></div>
        </section>

        {/* WHY CHEAPER */}
        <section className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 pt-24 md:px-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <H2>Чому у нас вигідніше</H2>
            <p className="mt-6 max-w-[50ch] text-[17px] leading-relaxed text-graphite">
              Ми не прив'язані до одного складу. Щоранку система завантажує прайси трьох постачальників, зіставляє однакові позиції й показує вам найнижчу ціну з урахуванням наявності у вашому регіоні.
            </p>
            <CallButton topic="Хочу порівняти ціни" className="mt-8 inline-block rounded-full bg-ink px-6 py-3.5 text-[15px] font-semibold text-white hover:bg-temper">Порівняти з моїм постачальником</CallButton>
          </div>
          <div className="rounded-[28px] border border-rule bg-card p-6 md:p-8">
            <div className="text-[14px] text-graphite">Арматура А500С Ø12, ціна за тонну</div>
            <ul className="mt-5 space-y-3">
              {[["Склад «Схід-Метал»", "33 890", "Харків, 42 т"], ["Склад «Захід-Сталь»", "34 870", "Львів, 18 т"], ["Склад «Дніпро-Прокат»", "32 900", "Дніпро, 64 т"]].map(([n, p, w], i) => (
                <li key={n} className={`flex items-center justify-between rounded-xl px-4 py-3.5 ${i === 2 ? "bg-temper-soft" : "bg-paper"}`}>
                  <span><span className="block text-[15px] font-medium">{n}</span><span className="text-[13px] text-graphite">{w}</span></span>
                  <span className="tnum font-display text-[18px] font-medium">{p} грн</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-center justify-between border-t border-rule pt-5">
              <span className="text-[15px]">Ваша ціна на budhub</span>
              <span className="tnum font-display text-[28px] font-semibold tracking-[-0.02em] text-temper">32 900 грн</span>
            </div>
          </div>
        </section>

        {/* ABOUT / PARTNERS */}
        <section id="about" className="mx-auto max-w-[1280px] scroll-mt-28 px-5 pt-24 md:px-8">
          <H2>Хто за цим стоїть</H2>
          <p className="mt-4 max-w-[62ch] text-[17px] leading-relaxed text-graphite">budhub об'єднує трьох постачальників, кожен відповідає за свій напрямок. Ви отримуєте асортимент і ціни великої компанії, а спілкуєтесь з одним менеджером.</p>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {[
              [P.mill, "Металопрокат і конструкції", "[Назва компанії-партнера]", "Чорний, нержавіючий і кольоровий метал, обробка й виготовлення за кресленнями."],
              [P.scaffold, "Фасадні системи та утеплення", "[Назва компанії-партнера]", "Утеплювачі, фасадні системи, клеї та комплектуючі для фасадних бригад і забудовників."],
              [P.roofBarn, "Покрівля та будматеріали", "[Назва компанії-партнера]", "Профнастил, металочерепиця, сендвіч-панелі, метизи для об'єктів будь-якого масштабу."],
            ].map(([img, dir, name, text]) => (
              <article key={dir} className="overflow-hidden rounded-[24px] border border-rule bg-card">
                <div className="relative aspect-[16/10]"><Image src={ph(img, 800)} alt="" fill sizes="(min-width:1024px) 400px, 100vw" className="object-cover" /></div>
                <div className="p-6">
                  <div className="text-[14px] font-medium text-temper">{dir}</div>
                  <h3 className="mt-1 font-display text-[21px] font-semibold tracking-[-0.01em]">{name}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-graphite">{text}</p>
                  <CallButton topic={dir} className="mt-5 rounded-full border border-ink px-5 py-2.5 text-[14px] font-medium hover:bg-ink hover:text-white">Зв'язатися з менеджером напрямку</CallButton>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SERVICES */}
        <section className="mx-auto max-w-[1280px] px-5 pt-24 md:px-8">
          <H2>Не тільки продаємо</H2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [P.grinding, "Різка в розмір", "Плазма, газ, гідроабразив, гільйотина. Продаємо від одного хлиста."],
              [P.welding, "Обробка і зварювання", "Гнуття, вальцювання, вироби й конструкції за вашими кресленнями."],
              [P.coils, "Покриття", "Оцинкування, анодування, хромування, порошкове фарбування."],
              [P.truck, "Доставка на об'єкт", "Власним транспортом або Новою Поштою, САТ, Делівері."],
            ].map(([img, t, d]) => (
              <article key={t} className="group overflow-hidden rounded-[22px] bg-card">
                <div className="relative aspect-[4/3] overflow-hidden"><Image src={ph(img, 600)} alt="" fill sizes="(min-width:1024px) 300px, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" /></div>
                <div className="p-5">
                  <h3 className="font-display text-[19px] font-semibold tracking-[-0.01em]">{t}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-graphite">{d}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* HOW / DELIVERY */}
        <section id="delivery" className="mx-auto max-w-[1280px] scroll-mt-28 px-5 pt-24 md:px-8">
          <H2>Як замовити</H2>
          <ol className="mt-10 grid gap-8 md:grid-cols-4">
            {[
              ["Заявка", "Кошик на сайті, кошторис файлом або дзвінок. Можна просто написати в Telegram."],
              ["Рахунок", "Менеджер підтверджує наявність і надсилає рахунок. Договір і специфікація за потреби."],
              ["Оплата", "Безготівково з ПДВ або без. Постійним клієнтам доступне відтермінування."],
              ["Доставка", "Відвантажуємо зі складу і веземо на об'єкт. Статус видно в кабінеті."],
            ].map(([t, d], i) => (
              <li key={t} className="border-t-2 border-ink pt-5">
                <span className="tnum font-display text-[15px] text-graphite">Крок {i + 1}</span>
                <h3 className="mt-2 font-display text-[22px] font-semibold tracking-[-0.02em]">{t}</h3>
                <p className="mt-2 text-[15.5px] leading-relaxed text-graphite">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ESTIMATE CTA */}
        <section className="mx-auto max-w-[1280px] px-5 pt-24 md:px-8">
          <div className="relative isolate grid items-center gap-10 overflow-hidden rounded-[32px] bg-temper p-7 text-white md:p-12 lg:grid-cols-[1.3fr_1fr]">
            <Image src={ph(P.frameWorker, 1400)} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-20 mix-blend-luminosity" />
            <div>
              <h2 className="font-display text-[clamp(30px,3.4vw,46px)] font-semibold leading-[1.04] tracking-[-0.03em]">Є кошторис? Порахуємо все замовлення одним рахунком</h2>
              <p className="mt-5 max-w-[52ch] text-[17px] leading-relaxed text-white/85">Надішліть файл або фото. Менеджер підбере позиції з наявності на трьох складах, запропонує вигідні заміни і надішле рахунок.</p>
            </div>
            <EstimateForm />
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto grid max-w-[1280px] gap-10 px-5 pt-24 md:px-8 lg:grid-cols-[1fr_1.6fr]">
          <H2>Часті питання</H2>
          <div className="divide-y divide-rule border-y border-rule">
            {[
              ["Навіщо реєструватися, щоб побачити ціну?", "Ціни на метал змінюються щодня і залежать від складу та обсягу. Після реєстрації ви бачите точну ціну, залишки у своєму регіоні та персональну знижку. Це безкоштовно і займає 30 секунд."],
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
        </section>
      </main>
      <Footer />
    </>
  );
}
