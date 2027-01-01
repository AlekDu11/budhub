import Link from "@/components/L";
import { Ico, I } from "@/components/Icons";
import { T } from "@/components/T";

const Row = ({ t, s }: { t: string; s?: string }) => (
  <li className="flex items-start gap-2.5">
    <Ico d="M5 12l5 5 9-10" className="mt-[3px] h-4 w-4 flex-none text-leaf" />
    <span><span className="font-medium text-ink"><T>{t}</T></span>{s && <span className="block text-[13px] text-graphite"><T>{s}</T></span>}</span>
  </li>
);

const Block = ({ icon, tone, title, more, children }: { icon: string; tone: string; title: string; more: [string, string]; children: React.ReactNode }) => (
  <section className="py-5 first:pt-0 last:pb-0">
    <div className="flex items-center gap-3">
      <span className={`grid h-10 w-10 flex-none place-items-center rounded-xl ${tone}`}><Ico d={icon} className="h-5 w-5" /></span>
      <h3 className="text-[16px] font-semibold"><T>{title}</T></h3>
    </div>
    <ul className="mt-3 space-y-2.5 text-[14.5px] leading-snug">{children}</ul>
    <Link href={more[0]} className="mt-3 inline-block text-[13.5px] font-semibold text-temper hover:underline"><T>{more[1]}</T></Link>
  </section>
);

/** Delivery, payment and warranty next to the product: short facts that match the delivery and returns pages. */
export function BuyInfo() {
  return (
    <aside className="divide-y divide-rule-soft rounded-[22px] bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)]">
      <Block icon={I.truck} tone="bg-[#fde8e7] text-[#da291c]" title="Доставка Новою Поштою" more={["/delivery", "Умови доставки"]}>
        <Row t="У відділення по всій Україні" s="невеликі товари — також у поштомат" />
        <Row t="Кур'єром на адресу" />
        <Row t="Вартість — за тарифами Нової Пошти" s="номер ТТН прийде в кабінет і в Telegram" />
      </Block>
      <Block icon={I.wallet} tone="bg-temper-soft text-temper" title="Оплата" more={["/delivery", "Способи оплати"]}>
        <Row t="Під час отримання" s="накладений платіж у відділенні Нової Пошти" />
        <Row t="Рахунок для ФОП і компаній" s="безготівково, з ПДВ" />
      </Block>
      <Block icon={I.shield} tone="bg-leaf-soft text-leaf" title="Гарантія і повернення" more={["/returns", "Як повернути товар"]}>
        <Row t="Гарантія виробника" s="термін — у гарантійному талоні" />
        <Row t="14 днів на обмін або повернення" s="якщо товар не був у використанні" />
      </Block>
    </aside>
  );
}
