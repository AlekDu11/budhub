// Excel of an order: code, name, quantity, price, discount, price after discount, sum — like the optbudtorg export the team is used to.
import { unitWithDisc, linesTotal, type DocLine, type Buyer } from "@/lib/docs";

export async function orderXlsx(o: { id: number; date: string; buyer: Buyer; lines: DocLine[] }): Promise<Buffer> {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = "DIYA TORG";
  const ws = wb.addWorksheet(`Замовлення ${o.id}`);
  ws.columns = [{ width: 5 }, { width: 10 }, { width: 60 }, { width: 8 }, { width: 12 }, { width: 10 }, { width: 16 }, { width: 14 }];
  ws.addRow([`Замовлення №${o.id} від ${o.date}`]).font = { bold: true, size: 13 };
  if (o.buyer.name) ws.addRow([`Покупець: ${[o.buyer.name, o.buyer.code && `код ${o.buyer.code}`, o.buyer.address, o.buyer.phone].filter(Boolean).join(", ")}`]);
  ws.addRow([]);
  const head = ws.addRow(["№", "Код", "Найменування", "К-сть", "Ціна, грн", "Знижка, %", "Ціна зі знижкою", "Сума, грн"]);
  head.font = { bold: true };
  head.eachCell((c) => { c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEEEEEE" } }; c.border = { bottom: { style: "thin" } }; });
  o.lines.forEach((l, i) => {
    const u = unitWithDisc(l);
    ws.addRow([i + 1, Number(l.c.split(":").pop()) || l.c, l.name, l.qty, l.price, l.disc ?? 0, u, Math.round(u * l.qty * 100) / 100]);
  });
  const t = ws.addRow(["", "", "Разом, з ПДВ", o.lines.reduce((n, l) => n + l.qty, 0), "", "", "", linesTotal(o.lines)]);
  t.font = { bold: true };
  for (const k of [5, 7, 8]) ws.getColumn(k).numFmt = "#,##0.00";
  return Buffer.from(await wb.xlsx.writeBuffer());
}
