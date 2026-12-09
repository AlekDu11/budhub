import { InfoPage } from "@/components/InfoPage";
import { I } from "@/components/Icons";
export const metadata = { title: "Контакти | ДІЯ БудТорг Хаб" };
export default function Page() {
  return <InfoPage title="Контакти" lead="Пишіть і телефонуйте — менеджери кожного напрямку на зв'язку в робочий час, а Telegram-бот приймає заявки цілодобово."
    note="Телефон, пошта й адреса — заготовка. Підставимо ваші дані."
    blocks={[
      { icon: I.phone, title: "Телефон", text: <><p className="tnum font-display text-[22px] font-semibold text-ink">+38 (0__) ___-__-__</p><p>Пн–Пт 8:00–18:00</p></> },
      { icon: I.tg, title: "Месенджери", text: <p>Telegram, Viber — відповідаємо протягом кількох хвилин у робочий час.</p> },
      { icon: I.truck, title: "Склад і самовивіз", text: <p>[Адреса складу], самовивіз за попередньою домовленістю.</p> },
      { icon: I.wallet, title: "Реквізити", text: <p>[Назва юрособи], ЄДРПОУ [________], працюємо з ПДВ і без.</p> },
    ]} />;
}
