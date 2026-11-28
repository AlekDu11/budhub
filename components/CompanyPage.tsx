"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { ProductCard } from "./ProductCard";
import { PhoneField, validPhone } from "./LeadForm";
import { companies, companyOf } from "@/lib/companies";
import { products, type Direction } from "@/lib/data";
import { ph } from "@/lib/photos";
import { saveLead, openCallback } from "@/lib/leadStore";

export function LogoSlot({ label, accent, size = 64 }: { label: string; accent: string; size?: number }) {
  return (
    <span className="grid flex-none place-items-center rounded-2xl border-2 border-dashed font-display text-[12px] font-semibold leading-tight" style={{ width: size, height: size, borderColor: accent, color: accent }}>
      Лого<br />{label.split(" ")[1]}
    </span>
  );
}

function CompanyForm({ companyId, accent, direction }: { companyId: Direction; accent: string; direction: string }) {
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  if (done)
    return (
      <div className="rounded-2xl bg-paper p-6">
        <p className="font-display text-[22px] font-semibold">Заявку надіслано</p>
        <p className="mt-2 text-[15px] text-graphite">Менеджер напрямку «{direction}» зв'яжеться з вами в робочий час.</p>
      </div>
    );
  return (
    <form noValidate className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      if (!validPhone(phone)) return setErr("Введіть номер повністю, наприклад +380 67 123 45 67");
      saveLead({ name: "З сторінки компанії", phone, kind: "Заявка компанії", note: `${direction}${msg ? ": " + msg : ""}` });
      setDone(true);
    }}>
      <PhoneField id={`cf-${companyId}`} value={phone} onChange={(v) => { setPhone(v); setErr(""); }} error={err} />
      <div>
        <label htmlFor={`cm-${companyId}`} className="text-[14px] font-medium">Що потрібно <span className="font-normal text-graphite">(необов'язково)</span></label>
        <textarea id={`cm-${companyId}`} value={msg} onChange={(e) => setMsg(e.target.value)} rows={3} placeholder="Наприклад: арматура Ø12, 4 т, доставка в Київ" className="mt-2 w-full rounded-xl border border-rule bg-white px-4 py-3 text-[16px] outline-none focus:border-ink" />
      </div>
      <button className="w-full rounded-xl py-4 text-[16px] font-semibold text-white" style={{ background: accent }}>Надіслати заявку</button>
    </form>
  );
}

export function CompanyPage({ id }: { id: Direction }) {
  const c = companyOf(id);
  const list = products.filter((p) => p.direction === id);
  const others = companies.filter((x) => x.id !== id);

  return (
    <>
      <Header />
      <main>
        {/* HERO */}
        <section className="relative isolate overflow-hidden bg-ink text-white">
          <Image src={ph(c.hero, 2000)} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-50" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(21,24,28,.92),rgba(21,24,28,.45))]" />
          <div className="mx-auto max-w-[1280px] px-5 py-14 md:px-8 lg:py-24">
            <nav className="text-[14px] text-white/70"><Link href="/" className="hover:text-white">Головна</Link> / {c.direction}</nav>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <span className="grid h-16 w-16 place-items-center rounded-2xl border-2 border-dashed border-white/60 text-center font-display text-[12px] font-semibold leading-tight">Лого<br />{c.label.split(" ")[1]}</span>
              <span className="rounded-full px-3.5 py-1.5 text-[14px] font-semibold" style={{ background: c.accent }}>{c.label}: {c.direction}</span>
            </div>
            <h1 className="mt-6 max-w-[18ch] font-display text-[clamp(36px,5vw,64px)] font-semibold leading-[1.02] tracking-[-0.035em]">{c.name}</h1>
            <p className="mt-5 max-w-[56ch] text-[18px] leading-relaxed text-white/80">{c.tagline}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#catalog" className="rounded-full px-7 py-4 text-[16px] font-semibold text-white" style={{ background: c.accent }}>Асортимент і ціни</a>
              <button onClick={() => openCallback(c.direction)} className="rounded-full border border-white/40 px-7 py-4 text-[16px] font-medium hover:bg-white/10">Зв'язатися з менеджером</button>
            </div>
          </div>
        </section>

        {/* PERKS */}
        <section className="border-b border-rule bg-card">
          <dl className="mx-auto grid max-w-[1280px] gap-6 px-5 py-8 sm:grid-cols-2 md:px-8 lg:grid-cols-4">
            {c.perks.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[14px] text-graphite">{k}</dt>
                <dd className="mt-1 font-display text-[19px] font-semibold tracking-[-0.01em]">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ABOUT */}
        <section className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 pt-20 md:px-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="font-display text-[clamp(30px,3.4vw,46px)] font-semibold leading-[1.04] tracking-[-0.03em]">Про компанію</h2>
            <p className="mt-6 max-w-[54ch] text-[17px] leading-relaxed text-graphite">{c.about}</p>
            <ul className="mt-6 space-y-2.5 text-[16px]">
              {["Тут перевага №1 вашої компанії", "Тут перевага №2: наприклад, власний транспорт", "Тут перевага №3: наприклад, сертифікати на кожну партію"].map((t) => (
                <li key={t} className="flex gap-3"><span className="mt-2 h-2 w-2 flex-none rounded-full" style={{ background: c.accent }} />{t}</li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {c.gallery.map((g, i) => (
              <div key={g} className={`relative overflow-hidden rounded-[20px] ${i === 0 ? "row-span-2 aspect-[3/4]" : "aspect-[4/3]"}`}>
                <Image src={ph(g, 700)} alt="" fill sizes="(min-width:1024px) 300px, 50vw" className="object-cover" />
              </div>
            ))}
          </div>
        </section>

        {/* CATALOG */}
        <section id="catalog" className="mx-auto max-w-[1280px] scroll-mt-28 px-5 pt-24 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[clamp(30px,3.4vw,46px)] font-semibold leading-[1.04] tracking-[-0.03em]">Асортимент</h2>
            <Link href={`/catalog?d=${id}`} className="text-[16px] font-medium hover:underline" style={{ color: c.accent }}>Відкрити з фільтрами</Link>
          </div>
          <p className="mt-3 max-w-[60ch] text-[16px] text-graphite">Ціни й наявність підтягуються з прайсів компанії автоматично. Точна ціна відкривається після реєстрації.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
        </section>

        {/* SERVICES */}
        <section className="mx-auto max-w-[1280px] px-5 pt-24 md:px-8">
          <h2 className="font-display text-[clamp(30px,3.4vw,46px)] font-semibold leading-[1.04] tracking-[-0.03em]">Послуги</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {c.services.map(([img, t, d]) => (
              <article key={t} className="overflow-hidden rounded-[22px] bg-card">
                <div className="relative aspect-[16/10]"><Image src={ph(img, 700)} alt="" fill sizes="(min-width:768px) 400px, 100vw" className="object-cover" /></div>
                <div className="p-5">
                  <h3 className="font-display text-[19px] font-semibold">{t}</h3>
                  <p className="mt-1.5 text-[15px] text-graphite">{d}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* CONTACT */}
        <section className="mx-auto max-w-[1280px] px-5 pt-24 md:px-8">
          <div className="grid gap-8 rounded-[32px] p-6 md:p-10 lg:grid-cols-[1fr_1fr]" style={{ background: c.accentSoft }}>
            <div>
              <h2 className="font-display text-[clamp(28px,3vw,40px)] font-semibold leading-[1.04] tracking-[-0.03em]">Залиште заявку напряму в компанію</h2>
              <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-graphite">Заявка потрапить менеджеру цього напрямку в CRM і в Telegram.</p>
              <div className="mt-8 flex items-center gap-4 rounded-2xl bg-card p-4">
                <span className="grid h-14 w-14 flex-none place-items-center rounded-full font-display text-[18px] font-semibold text-white" style={{ background: c.accent }}>М</span>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[18px] font-semibold">{c.manager.name}</div>
                  <div className="text-[14px] text-graphite">{c.manager.role}</div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[14px] font-medium text-white">
                <a href="#" className="rounded-xl bg-[#229ED9] py-3">Telegram</a>
                <a href="#" className="rounded-xl bg-[#7360F2] py-3">Viber</a>
                <a href="tel:+380000000000" className="rounded-xl bg-ink py-3">Подзвонити</a>
              </div>
            </div>
            <div className="rounded-[24px] bg-card p-6"><CompanyForm companyId={id} accent={c.accent} direction={c.direction} /></div>
          </div>
        </section>

        {/* OTHER COMPANIES */}
        <section className="mx-auto max-w-[1280px] px-5 pt-24 md:px-8">
          <h2 className="font-display text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.03em]">Інші компанії об'єднання</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {others.map((o) => (
              <Link key={o.id} href={o.href} className="group relative isolate flex min-h-[240px] flex-col justify-end overflow-hidden rounded-[24px] p-6 text-white">
                <Image src={ph(o.hero, 900)} alt="" fill sizes="(min-width:768px) 600px, 100vw" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(21,24,28,.1),rgba(21,24,28,.85))]" />
                <span className="w-fit rounded-full px-3 py-1 text-[13px] font-semibold" style={{ background: o.accent }}>{o.label}</span>
                <span className="mt-3 font-display text-[24px] font-semibold tracking-[-0.02em]">{o.direction}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
