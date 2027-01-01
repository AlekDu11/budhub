import { InfoPage } from "@/components/InfoPage";
import { langAlternates } from "@/lib/catalogMeta";
import { I } from "@/components/Icons";
export const metadata = { title: "Сервіс і гарантія | DIYA TORG", alternates: langAlternates("/service", "uk") };
export default function Page() {
  return <InfoPage title="Сервіс і гарантія" lead="На техніку діє гарантія виробника. Допомагаємо з гарантійними питаннями, запчастинами і приладдям."
    blocks={[
      { icon: I.shield, title: "Гарантія", text: <p>Строк і умови гарантії вказані в гарантійному талоні виробника, який іде разом із товаром.</p> },
      { icon: I.shield, title: "Якщо товар зламався", text: <p>Якщо товар зламався в гарантійний строк — напишіть або зателефонуйте нам: підкажемо, куди звернутися за адресою з гарантійного талона, і допоможемо з відправкою.</p> },
      { icon: I.truck, title: "Запчастини і приладдя", text: <p>У каталозі є запчастини, ланцюги, шини, акумулятори і приладдя до техніки.</p> },
      { icon: I.tg, title: "Консультація", text: <p>Підберемо техніку під ваші задачі: потужність генератора, тип культиватора, мотоцикл під зріст і досвід.</p> },
    ]} />;
}
