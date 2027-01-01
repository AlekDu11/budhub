"use client";
import { useState } from "react";
import { saveLead } from "@/lib/leadStore";
import { T } from "@/components/T";

export function PhoneField({ id, value, onChange, error, dark = false }: { id: string; value: string; onChange: (v: string) => void; error?: string; dark?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className={`text-[14px] font-medium ${dark ? "text-white" : ""}`}><T>Телефон</T></label>
      <input
        id={id} type="tel" inputMode="tel" value={value} onChange={(e) => onChange(e.target.value)} placeholder="+380 67 123 45 67"
        aria-invalid={!!error} aria-describedby={error ? id + "-e" : undefined}
        className={`tnum mt-2 h-13 w-full rounded-xl border bg-white px-4 py-3.5 text-[16px] text-ink outline-none focus:border-ink ${error ? "border-[#B3261E]" : "border-rule"}`}
      />
      {error && <p id={id + "-e"} className={`mt-1.5 text-[13.5px] ${dark ? "text-[#FFB4AB]" : "text-[#B3261E]"}`}>{error}</p>}
    </div>
  );
}

export const validPhone = (p: string) => p.replace(/\D/g, "").length >= 9;

/** Hero lead magnet: phone + direction → price list in messenger. */
export function PriceListForm() {
  const [phone, setPhone] = useState("");
  const [dir, setDir] = useState("Генератори");
  const [via, setVia] = useState("Telegram");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);

  if (done)
    return (
      <div className="py-6 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ok-soft text-ok">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
        </div>
        <p className="mt-4 font-display text-[22px] font-semibold tracking-[-0.02em]"><T>Заявку отримали</T></p>
        <p className="mt-2 text-[15px] text-graphite">Менеджер напише вам у {via} в робочий час і надішле ціни по розділу «{dir}».</p>
      </div>
    );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!validPhone(phone)) return setErr("Введіть номер повністю, наприклад +380 67 123 45 67");
        saveLead({ name: "З сайту", phone, kind: "Прайс-лист", note: `${dir}, надіслати в ${via}` });
        setDone(true);
      }}
      className="space-y-4"
    >
      <fieldset>
        <legend className="text-[14px] font-medium"><T>Що потрібно</T></legend>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {["Генератори", "Сад і город", "Агротехніка", "Мото і вело", "Інструмент", "Інше"].map((d) => (
            <button type="button" key={d} aria-pressed={dir === d} onClick={() => setDir(d)} className={`h-11 rounded-xl text-[14px] font-medium ${dir === d ? "bg-ink text-white" : "bg-paper hover:bg-rule-soft"}`}><T>{d}</T></button>
          ))}
        </div>
      </fieldset>
      <PhoneField id="hero-phone" value={phone} onChange={(v) => { setPhone(v); setErr(""); }} error={err} />
      <fieldset>
        <legend className="text-[14px] font-medium"><T>Куди надіслати</T></legend>
        <div className="mt-2 flex gap-4 text-[15px]">
          {["Telegram", "Viber", "SMS"].map((v) => (
            <label key={v} className="flex items-center gap-2"><input type="radio" name="via" checked={via === v} onChange={() => setVia(v)} className="h-4 w-4 accent-[var(--color-temper)]" /> {v}</label>
          ))}
        </div>
      </fieldset>
      <button className="h-13 w-full rounded-xl bg-temper py-4 text-[16px] font-semibold text-white hover:bg-temper-deep"><T>Отримати ціни</T></button>
      <p className="text-center text-[12.5px] text-graphite"><T>Без розсилок. Лише відповідь менеджера.</T></p>
    </form>
  );
}

/** Estimate upload: file + phone. */
export function EstimateForm() {
  const [file, setFile] = useState<string>("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  if (done)
    return (
      <div className="rounded-2xl bg-white/10 p-6">
        <p className="font-display text-[22px] font-semibold"><T>Кошторис отримали</T></p>
        <p className="mt-2 text-[15px] text-white/75"><T>Менеджер підбере позиції з наявності й надішле рахунок протягом робочого дня.</T></p>
      </div>
    );
  return (
    <form noValidate className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      if (!validPhone(phone)) return setErr("Введіть номер повністю, наприклад +380 67 123 45 67");
      saveLead({ name: "З сайту", phone, kind: "Кошторис", note: file ? `Файл: ${file}` : "Кошторис без файлу, уточнити" });
      setDone(true);
    }}>
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/35 px-4 py-7 text-center hover:border-white/70">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>
        <span className="mt-2 text-[15px] font-medium">{file || "Прикріпити кошторис"}</span>
        <span className="mt-1 text-[13px] text-white/60"><T>Excel, PDF або фото</T></span>
        <input type="file" className="sr-only" onChange={(e) => setFile(e.target.files?.[0]?.name || "")} />
      </label>
      <PhoneField id="est-phone" value={phone} onChange={(v) => { setPhone(v); setErr(""); }} error={err} dark />
      <button className="w-full rounded-xl bg-white py-4 text-[16px] font-semibold text-ink hover:bg-paper"><T>Надіслати на прорахунок</T></button>
    </form>
  );
}
