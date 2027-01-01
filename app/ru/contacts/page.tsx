import { InfoPage } from "@/components/InfoPage";
import { I } from "@/components/Icons";
import { COMPANY, hasPhone, phoneHref, phoneText } from "@/lib/company";
import { COMPANY_RU } from "@/lib/companyRu";
import { langAlternates } from "@/lib/catalogMeta";

export const metadata = { title: "Контакты | DIYA TORG", description: "Контакты интернет-магазина DIYA TORG: телефон, мессенджеры, адрес склада, реквизиты.", alternates: langAlternates("/contacts", "ru") };
export default function Page() {
  const blocks = [
    { icon: I.phone, title: "Связь", text: <>{hasPhone() ? <p className="tnum font-display text-[22px] font-semibold text-ink"><a href={phoneHref()}>{phoneText()}</a></p> : <p>Закажите звонок — менеджер перезвонит в рабочее время.</p>}{COMPANY.email && <p><a href={`mailto:${COMPANY.email}`} className="text-temper">{COMPANY.email}</a></p>}{COMPANY.hours && <p>{COMPANY.hours}</p>}</> },
    ...(COMPANY.telegram || COMPANY.viber ? [{ icon: I.tg, title: "Мессенджеры", text: <p className="flex gap-3">{COMPANY.telegram && <a href={COMPANY.telegram} className="font-semibold text-temper">Telegram</a>}{COMPANY.viber && <a href={COMPANY.viber} className="font-semibold text-temper">Viber</a>}</p> }] : []),
    ...(COMPANY.warehouse ? [{ icon: I.truck, title: "Склад и самовывоз", text: <><p>{COMPANY.warehouse}</p>{COMPANY.mapUrl && <p><a href={COMPANY.mapUrl} target="_blank" rel="noreferrer" className="font-semibold text-temper underline">Открыть на карте</a></p>}</> }] : []),
    ...(COMPANY.legalName ? [{ icon: I.wallet, title: "Реквизиты", text: <><p>{COMPANY_RU.legalName}</p>{COMPANY.edrpou && <p>Код: {COMPANY.edrpou}</p>}{COMPANY.legalAddress && <p>{COMPANY_RU.legalAddress}</p>}{COMPANY_RU.vat && <p>{COMPANY_RU.vat}</p>}</> }] : []),
  ];
  return <InfoPage title="Контакты" lead="Пишите и звоните — менеджеры на связи в рабочее время, а заявки с сайта принимаем круглосуточно." blocks={blocks} />;
}
