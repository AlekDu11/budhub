import { InfoPage } from "@/components/InfoPage";
import { langAlternates } from "@/lib/catalogMeta";
import { I } from "@/components/Icons";
import Link from "next/link";
import { COMPANY, hasPhone, phoneHref, phoneText } from "@/lib/company";

export const metadata = {
  title: "Про компанію | DIYA TORG",
  description: "DIYA TORG — інтернет-магазин ТОВ «3Д БудТорг» (Київ): техніка, інструмент і товари для дому для покупців і підприємців. Як ми працюємо, реквізити і контакти.",
  alternates: langAlternates("/about", "uk"),
};

export default function Page() {
  return (
    <InfoPage title="Про компанію"
      lead={`DIYA TORG — інтернет-магазин ${COMPANY.legalName} (м. Київ). Продаємо техніку, інструмент і товари для дому, саду і господарства роздрібним покупцям і підприємцям по всій Україні.`}
      blocks={[
        { icon: I.truck, title: "Звідки товар", text: <><p>Товар відвантажується зі складів наших постачальників — дистриб'юторів техніки й інструменту в Україні. Ми не тримаємо власного складу, тому наявність і ціни на сайті щодня оновлюються з їхніх залишків.</p><p>Після замовлення менеджер перевіряє наявність, підтверджує суму і строк відправки — і лише після цього замовлення йде в роботу.</p></> },
        { icon: I.wallet, title: "Оплата і документи", text: <><p>Накладений платіж на Новій Пошті або оплата за реквізитами. Для ФОП і юридичних осіб — безготівковий розрахунок з ПДВ.</p><p>До кожного замовлення формуємо рахунок і видаткову накладну. <Link href="/delivery" className="font-semibold text-temper">Доставка і оплата</Link></p></> },
        { icon: I.shield, title: "Гарантія і повернення", text: <><p>На техніку діє гарантія виробника — строк і умови вказані в гарантійному талоні.</p><p>Повернути або обміняти товар належної якості можна протягом 14 днів згідно із Законом «Про захист прав споживачів». <Link href="/returns" className="font-semibold text-temper">Умови повернення</Link></p></> },
        { icon: I.phone, title: "Контакти і реквізити", text: <><p>{COMPANY.legalName}, код ЄДРПОУ {COMPANY.edrpou}</p><p>{COMPANY.legalAddress}</p>{COMPANY.vat && <p>{COMPANY.vat}</p>}{hasPhone() && <p><a href={phoneHref()} className="font-semibold text-temper">{phoneText()}</a></p>}{COMPANY.email && <p><a href={`mailto:${COMPANY.email}`} className="font-semibold text-temper">{COMPANY.email}</a></p>}{COMPANY.hours && <p>{COMPANY.hours}</p>}</> },
      ]} />
  );
}
