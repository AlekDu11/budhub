import { InfoPage } from "@/components/InfoPage";
import { I } from "@/components/Icons";
import { COMPANY } from "@/lib/company";
import { fmt } from "@/lib/data";

export const metadata = { title: "Доставка і оплата | DIYA shop", description: "Доставка товарів DIYA shop по всій Україні Новою Поштою, самовивіз, способи оплати для покупців і бізнесу." };
export default function Page() {
  return <InfoPage title="Доставка і оплата" lead="Відправляємо по всій Україні. Після оформлення менеджер підтверджує наявність, суму і зручний спосіб доставки та оплати."
    blocks={[
      { icon: I.truck, title: "Нова Пошта", text: <><p>На відділення, у поштомат або кур'єром за адресою — за тарифами перевізника.</p>{COMPANY.freeDeliveryFrom > 0 && <p><b className="text-ink">Безкоштовно</b> при замовленні від {fmt(COMPANY.freeDeliveryFrom)} грн.</p>}<p>Номер ТТН з'являється в особистому кабінеті одразу після відправки.</p></> },
      { icon: I.truck, title: "Самовивіз", text: COMPANY.warehouse ? <><p>{COMPANY.warehouse}</p>{COMPANY.hours && <p>{COMPANY.hours}</p>}<p>Попередньо узгодьте час з менеджером.</p></> : <p>Можливий за попередньою домовленістю — адресу складу повідомить менеджер.</p> },
      { icon: I.wallet, title: "Оплата для покупців", text: <><p>Накладений платіж при отриманні на Новій Пошті або оплата за реквізитами.</p><p>Спосіб оплати менеджер узгоджує під час підтвердження замовлення.</p></> },
      { icon: I.wallet, title: "Оплата для бізнесу", text: <><p>Безготівковий розрахунок за рахунком для ФОП і юридичних осіб, з усіма документами.</p><p>Оптовим покупцям — індивідуальні ціни після реєстрації.</p></> },
    ]} />;
}
