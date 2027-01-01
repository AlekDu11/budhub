import { InfoPage } from "@/components/InfoPage";
import { langAlternates } from "@/lib/catalogMeta";
import { I } from "@/components/Icons";
import { COMPANY, hasPhone, phoneHref, phoneText } from "@/lib/company";

export const metadata = { title: "Контакти | DIYA TORG", description: "Контакти інтернет-магазину DIYA TORG: телефон, месенджери, адреса складу, реквізити.", alternates: langAlternates("/contacts", "uk") };
export default function Page() {
  const blocks = [
    { icon: I.phone, title: "Зв'язок", text: <>{hasPhone() ? <p className="tnum font-display text-[22px] font-semibold text-ink"><a href={phoneHref()}>{phoneText()}</a></p> : <p>Замовте дзвінок — менеджер передзвонить у робочий час.</p>}{COMPANY.email && <p><a href={`mailto:${COMPANY.email}`} className="text-temper">{COMPANY.email}</a></p>}{COMPANY.hours && <p>{COMPANY.hours}</p>}</> },
    ...(COMPANY.telegram || COMPANY.viber ? [{ icon: I.tg, title: "Месенджери", text: <p className="flex gap-3">{COMPANY.telegram && <a href={COMPANY.telegram} className="font-semibold text-temper">Telegram</a>}{COMPANY.viber && <a href={COMPANY.viber} className="font-semibold text-temper">Viber</a>}</p> }] : []),
    ...(COMPANY.warehouse ? [{ icon: I.truck, title: "Склад і самовивіз", text: <><p>{COMPANY.warehouse}</p>{COMPANY.mapUrl && <p><a href={COMPANY.mapUrl} target="_blank" rel="noreferrer" className="font-semibold text-temper underline">Відкрити на мапі</a></p>}</> }] : []),
    ...(COMPANY.legalName ? [{ icon: I.wallet, title: "Реквізити", text: <><p>{COMPANY.legalName}</p>{COMPANY.edrpou && <p>Код: {COMPANY.edrpou}</p>}{COMPANY.legalAddress && <p>{COMPANY.legalAddress}</p>}{COMPANY.vat && <p>{COMPANY.vat}</p>}</> }] : []),
  ];
  return <InfoPage title="Контакти" lead="Пишіть і телефонуйте — менеджери на зв'язку в робочий час, а заявки з сайту приймаємо цілодобово." blocks={blocks} />;
}
