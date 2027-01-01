import { InfoPage } from "@/components/InfoPage";
import { langAlternates } from "@/lib/catalogMeta";
import { I } from "@/components/Icons";
import { COMPANY } from "@/lib/company";
import { fmt } from "@/lib/data";

export const metadata = { title: "Доставка і оплата | DIYA TORG", description: "Доставка DIYA TORG Новою Поштою по всій Україні. Способи оплати для покупців і бізнесу.", alternates: langAlternates("/delivery", "uk") };
export default function Page() {
  return <InfoPage title="Доставка і оплата" lead="Відправляємо Новою Поштою по всій Україні. Доставку оплачує покупець. Після оформлення менеджер підтверджує наявність, суму і зручний спосіб доставки та оплати."
    blocks={[
      { icon: I.truck, title: "Нова Пошта", text: <><p>По всій Україні: на відділення, у поштомат або кур'єром за адресою. Доставку оплачує покупець за тарифами перевізника.</p><p>Доступні всі способи розрахунку Нової Пошти, зокрема накладений платіж.</p>{COMPANY.freeDeliveryFrom > 0 && <p><b className="text-ink">Безкоштовно</b> при замовленні від {fmt(COMPANY.freeDeliveryFrom)} грн.</p>}<p>Номер ТТН з'являється в особистому кабінеті одразу після відправки.</p></> },
      { icon: I.truck, title: "Київ і область", text: <><p>Інші способи доставки по Києву й області можливі за домовленістю — менеджер заздалегідь назве вартість і погодить її з вами.</p></> },
      { icon: I.truck, title: "Самовивіз", text: COMPANY.warehouse ? <><p>{COMPANY.warehouse}{COMPANY.mapUrl && <> · <a href={COMPANY.mapUrl} target="_blank" rel="noreferrer" className="font-semibold text-temper underline">на мапі</a></>}</p>{COMPANY.hours && <p>{COMPANY.hours}</p>}<p>Попередньо узгодьте час з менеджером.</p></> : <p>Можливий у Києві за попередньою домовленістю — адресу і час менеджер повідомить після підтвердження замовлення.</p> },
      { icon: I.wallet, title: "Оплата для покупців", text: <><p>Накладений платіж при отриманні на Новій Пошті або оплата за реквізитами.</p><p>Спосіб оплати менеджер узгоджує під час підтвердження замовлення.</p></> },
      { icon: I.wallet, title: "Оплата для бізнесу", text: <><p>Безготівковий розрахунок за рахунком для ФОП і юридичних осіб, з усіма документами.</p><p>Знижки для підприємців — після консультації з менеджером.</p></> },
    ]} />;
}
