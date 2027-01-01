import { InfoPage } from "@/components/InfoPage";
import { I } from "@/components/Icons";
import Link from "@/components/L";
import { COMPANY, hasPhone, phoneHref, phoneText } from "@/lib/company";
import { COMPANY_RU } from "@/lib/companyRu";
import { langAlternates } from "@/lib/catalogMeta";

export const metadata = {
  title: "О компании | DIYA TORG",
  description: `DIYA TORG — интернет-магазин ${COMPANY_RU.legalName} (Киев): техника, инструмент и товары для дома для покупателей и предпринимателей. Как мы работаем, реквизиты и контакты.`,
  alternates: langAlternates("/about", "ru"),
};

export default function Page() {
  return (
    <InfoPage title="О компании"
      lead={`DIYA TORG — интернет-магазин ${COMPANY_RU.legalName} (г. Киев). Продаем технику, инструмент и товары для дома, сада и хозяйства розничным покупателям и предпринимателям по всей Украине.`}
      blocks={[
        { icon: I.truck, title: "Откуда товар", text: <><p>Товар отгружается со складов наших поставщиков — дистрибьюторов техники и инструмента в Украине. Мы не держим собственного склада, поэтому наличие и цены на сайте ежедневно обновляются по их остаткам.</p><p>После заказа менеджер проверяет наличие, подтверждает сумму и срок отправки — и только после этого заказ идет в работу.</p></> },
        { icon: I.wallet, title: "Оплата и документы", text: <><p>Наложенный платеж на Новой Почте или оплата по реквизитам. Для ФЛП и юридических лиц — безналичный расчет с НДС.</p><p>К каждому заказу формируем счет и расходную накладную. <Link href="/ru/delivery" className="font-semibold text-temper">Доставка и оплата</Link></p></> },
        { icon: I.shield, title: "Гарантия и возврат", text: <><p>На технику действует гарантия производителя — срок и условия указаны в гарантийном талоне.</p><p>Вернуть или обменять товар надлежащего качества можно в течение 14 дней согласно Закону «О защите прав потребителей». <Link href="/ru/returns" className="font-semibold text-temper">Условия возврата</Link></p></> },
        { icon: I.phone, title: "Контакты и реквизиты", text: <><p>{COMPANY_RU.legalName}, код ЕГРПОУ {COMPANY.edrpou}</p><p>{COMPANY_RU.legalAddress}</p>{COMPANY_RU.vat && <p>{COMPANY_RU.vat}</p>}{hasPhone() && <p><a href={phoneHref()} className="font-semibold text-temper">{phoneText()}</a></p>}{COMPANY.email && <p><a href={`mailto:${COMPANY.email}`} className="font-semibold text-temper">{COMPANY.email}</a></p>}{COMPANY.hours && <p>{COMPANY.hours}</p>}</> },
      ]} />
  );
}
