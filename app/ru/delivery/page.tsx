import { InfoPage } from "@/components/InfoPage";
import { I } from "@/components/Icons";
import { COMPANY } from "@/lib/company";
import { fmt } from "@/lib/data";
import { langAlternates } from "@/lib/catalogMeta";

export const metadata = { title: "Доставка и оплата | DIYA TORG", description: "Доставка DIYA TORG Новой Почтой по всей Украине. Способы оплаты для покупателей и бизнеса.", alternates: langAlternates("/delivery", "ru") };
export default function Page() {
  return <InfoPage title="Доставка и оплата" lead="Отправляем Новой Почтой по всей Украине. Доставку оплачивает покупатель. После оформления менеджер подтверждает наличие, сумму и удобный способ доставки и оплаты."
    blocks={[
      { icon: I.truck, title: "Новая Почта", text: <><p>По всей Украине: в отделение, в почтомат или курьером по адресу. Доставку оплачивает покупатель по тарифам перевозчика.</p><p>Доступны все способы расчета Новой Почты, в том числе наложенный платеж.</p>{COMPANY.freeDeliveryFrom > 0 && <p><b className="text-ink">Бесплатно</b> при заказе от {fmt(COMPANY.freeDeliveryFrom)} грн.</p>}<p>Номер ТТН появляется в личном кабинете сразу после отправки.</p></> },
      { icon: I.truck, title: "Киев и область", text: <><p>Другие способы доставки по Киеву и области возможны по договоренности — менеджер заранее назовет стоимость и согласует ее с вами.</p></> },
      { icon: I.truck, title: "Самовывоз", text: COMPANY.warehouse ? <><p>{COMPANY.warehouse}{COMPANY.mapUrl && <> · <a href={COMPANY.mapUrl} target="_blank" rel="noreferrer" className="font-semibold text-temper underline">на карте</a></>}</p>{COMPANY.hours && <p>{COMPANY.hours}</p>}<p>Заранее согласуйте время с менеджером.</p></> : <p>Возможен в Киеве по предварительной договоренности — адрес и время менеджер сообщит после подтверждения заказа.</p> },
      { icon: I.wallet, title: "Оплата для покупателей", text: <><p>Наложенный платеж при получении на Новой Почте или оплата по реквизитам.</p><p>Способ оплаты менеджер согласовывает при подтверждении заказа.</p></> },
      { icon: I.wallet, title: "Оплата для бизнеса", text: <><p>Безналичный расчет по счету для ФЛП и юридических лиц, со всеми документами.</p><p>Скидки для предпринимателей — после консультации с менеджером.</p></> },
    ]} />;
}
