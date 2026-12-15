// PDF of «Рахунок на оплату» and «Видаткова накладна», laid out like the 1C forms the team already sends (№40, №42).
import path from "node:path";
import { SELLER, docRows, fmt2, moneyWords, type Buyer, type DocLine } from "@/lib/docs";

type Kind = "invoice" | "waybill";
type Opts = { kind: Kind; no: number; date: string | null; buyer: Buyer; lines: DocLine[]; stamp: string | null };

type Printer = { createPdfKitDocument: (d: unknown) => { on: (e: string, f: (x?: Buffer) => void) => void; end: () => void } };
let printer: Printer | null = null;
async function pdfPrinter() {
  if (!printer) {
    const PdfPrinter = ((await import("pdfmake")) as { default: new (f: unknown) => Printer }).default;
    const dir = path.join(process.cwd(), "lib", "fonts");
    const reg = path.join(dir, "Roboto-Regular.ttf"), med = path.join(dir, "Roboto-Medium.ttf");
    printer = new PdfPrinter({ Roboto: { normal: reg, bold: med, italics: reg, bolditalics: med } });
  }
  return printer;
}
const render = async (def: unknown) => {
  const doc = (await pdfPrinter()).createPdfKitDocument(def);
  return new Promise<Buffer>((res, rej) => {
    const parts: Buffer[] = [];
    doc.on("data", (c) => c && parts.push(c));
    doc.on("end", () => res(Buffer.concat(parts)));
    doc.on("error", () => rej(new Error("pdf")));
    doc.end();
  });
};

const sellerLine = `п/р ${SELLER.iban} у банку ${SELLER.bank},\n${SELLER.address}, тел.: ${SELLER.phone},\nкод за ЄДРПОУ ${SELLER.edrpou}, ІПН ${SELLER.ipn}`;
const buyerText = (b: Buyer) => [b.name || "—", [b.code && `код ${b.code}`, b.address, b.phone && `тел.: ${b.phone}`].filter(Boolean).join(", ")].filter(Boolean);

export async function docPdf(o: Opts): Promise<Buffer> {
  const { rows, net, vat, total } = docRows(o.lines);
  const inv = o.kind === "invoice";
  const title = inv ? `Рахунок на оплату № ${o.no} від ${o.date ?? ""}` : `Видаткова накладна № ${o.no} від ${o.date ?? "\"___\"______________ 20__ р."}`;
  const label = (t: string) => ({ text: t, decoration: "underline", fontSize: 9 });
  const party = (k: string, main: string, rest: string | string[]) => ({
    columns: [{ width: 70, ...label(k) }, { width: "*", stack: [{ text: main, bold: true, fontSize: 10 }, ...(Array.isArray(rest) ? rest : [rest]).filter(Boolean).map((t) => ({ text: t, fontSize: 8.5 }))] }],
    margin: [0, 0, 0, 6],
  });
  const head = ["№", inv ? "Товари (роботи, послуги)" : "Товар", "Кількість", "Ціна без ПДВ", "Сума без ПДВ"].map((t) => ({ text: t, bold: true, fontSize: 9, alignment: "center", fillColor: "#eeeeee" }));
  const body = rows.map((x) => [
    { text: String(x.n), alignment: "center" }, { text: x.name }, { text: `${x.qty} ${x.unit}`, alignment: "right" },
    { text: fmt2(x.net), alignment: "right" }, { text: fmt2(x.sum), alignment: "right" },
  ]);
  const totals = [["Разом:", fmt2(net)], ["Сума ПДВ:", fmt2(vat)], ["Всього із ПДВ:", fmt2(total)]].map(([k, v]) => ({
    columns: [{ text: k, width: "*", alignment: "right", bold: true }, { text: v, width: 110, alignment: "right", bold: true }], margin: [0, 1, 0, 1],
  }));

  const content: unknown[] = [];
  if (inv) {
    content.push(
      { text: "Увага! Оплата цього рахунку означає погодження з умовами поставки товарів. Повідомлення про оплату є обов'язковим, в іншому випадку не гарантується наявність товарів на складі. Товар відпускається за фактом надходження коштів на п/р Постачальника, самовивозом, за наявності довіреності та паспорта.", fontSize: 7.5, alignment: "center", margin: [0, 0, 0, 8] },
      { text: "Зразок заповнення платіжного доручення", bold: true, fontSize: 9, alignment: "center", margin: [0, 0, 0, 4] },
      {
        table: { widths: [90, "*"], body: [
          [{ text: "Отримувач", fontSize: 9 }, { text: SELLER.name, bold: true, fontSize: 9 }],
          [{ text: "Код", fontSize: 9 }, { text: SELLER.edrpou, bold: true, fontSize: 9 }],
          [{ text: "Банк отримувача", fontSize: 9 }, { text: `${SELLER.bank}    КРЕДИТ рах. № ${SELLER.iban}`, bold: true, fontSize: 9 }],
        ] }, layout: { hLineWidth: () => 0.6, vLineWidth: () => 0.6 }, margin: [0, 0, 0, 14],
      },
    );
  }
  content.push(
    { text: title, bold: true, fontSize: 14, margin: [0, 0, 0, 4] },
    { canvas: [{ type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.5 }], margin: [0, 0, 0, 8] },
    party("Постачальник:", SELLER.name, sellerLine.split("\n")),
    party("Покупець:", buyerText(o.buyer)[0], buyerText(o.buyer).slice(1)),
    { columns: [{ width: 70, text: "Договір:", fontSize: 9 }, { text: o.buyer.contract || "Основний договір", fontSize: 9 }], margin: [0, 0, 0, 8] },
    { table: { headerRows: 1, widths: [22, "*", 60, 75, 85], body: [head, ...body] }, fontSize: 8.5, layout: { hLineWidth: () => 0.6, vLineWidth: () => 0.6, paddingTop: () => 2, paddingBottom: () => 2 } },
    { stack: totals, margin: [0, 6, 0, 6] },
    { text: `Всього найменувань ${rows.length}, на суму ${fmt2(total)} грн.`, fontSize: 9 },
    { text: moneyWords(total), bold: true, fontSize: 10 },
    { text: `У т.ч. ПДВ: ${moneyWords(vat)}`, bold: true, fontSize: 10, margin: [0, 0, 0, 10] },
  );

  // the signature block, with the stamp laid over it like on the paper copy
  const stamp = o.stamp ? { image: o.stamp, width: 150, relativePosition: { x: inv ? 150 : 50, y: -75 } } : null;
  if (inv) {
    content.push({ canvas: [{ type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.5 }], margin: [0, 0, 0, 14] });
    content.push({ columns: [{ width: "*", text: "" }, { width: 300, stack: [
      { columns: [{ text: "Виписав(ла):", bold: true, width: 80 }, { stack: [{ canvas: [{ type: "line", x1: 0, y1: 12, x2: 200, y2: 12, lineWidth: 0.6 }] }, { text: `Директор ${SELLER.director}`, fontSize: 8.5 }] }] },
      ...(stamp ? [stamp] : []),
    ] }] });
  } else {
    content.push({ columns: [{ text: "Місце складання:", width: 90, fontSize: 9 }, { text: SELLER.place, fontSize: 9 }], margin: [0, 0, 0, 6] });
    content.push({ canvas: [{ type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.5 }], margin: [0, 0, 0, 10] });
    content.push({ columns: [
      { width: 250, stack: [
        { text: "Від постачальника*", bold: true, fontSize: 10, margin: [0, 0, 0, 20] },
        { canvas: [{ type: "line", x1: 0, y1: 0, x2: 230, y2: 0, lineWidth: 0.6 }] },
        { text: `Директор ${SELLER.director}`, bold: true, fontSize: 8.5 },
        { text: "* Відповідальний за здійснення господарської операції\nі правильність її оформлення", fontSize: 7.5 },
        ...(stamp ? [stamp] : []),
      ] },
      { width: 15, text: "" },
      { width: "*", stack: [
        { text: "Отримав(ла)", bold: true, fontSize: 10, margin: [0, 0, 0, 20] },
        { canvas: [{ type: "line", x1: 0, y1: 0, x2: 250, y2: 0, lineWidth: 0.6 }] },
        { columns: [{ text: "За довіреністю", fontSize: 8.5 }, { text: "№", fontSize: 8.5 }, { text: "від", fontSize: 8.5 }], margin: [0, 6, 0, 0] },
      ] },
    ] });
  }

  return render({
    pageSize: "A4", pageMargins: [40, 30, 40, 30], content,
    defaultStyle: { font: "Roboto", fontSize: 9 },
    info: { title: title, author: SELLER.short },
  });
}
