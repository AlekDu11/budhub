import { InfoPage } from "@/components/InfoPage";
import { I } from "@/components/Icons";
import { langAlternates } from "@/lib/catalogMeta";
export const metadata = { title: "Сервис и гарантия | DIYA TORG", alternates: langAlternates("/service", "ru") };
export default function Page() {
  return <InfoPage title="Сервис и гарантия" lead="На технику действует гарантия производителя. Помогаем с гарантийными вопросами, запчастями и принадлежностями."
    blocks={[
      { icon: I.shield, title: "Гарантия", text: <p>Срок и условия гарантии указаны в гарантийном талоне производителя, который идет вместе с товаром.</p> },
      { icon: I.shield, title: "Если товар сломался", text: <p>Если товар сломался в гарантийный срок — напишите или позвоните нам: подскажем, куда обратиться по адресу из гарантийного талона, и поможем с отправкой.</p> },
      { icon: I.truck, title: "Запчасти и принадлежности", text: <p>В каталоге есть запчасти, цепи, шины, аккумуляторы и принадлежности к технике.</p> },
      { icon: I.tg, title: "Консультация", text: <p>Подберем технику под ваши задачи: мощность генератора, тип культиватора, мотоцикл под рост и опыт.</p> },
    ]} />;
}
