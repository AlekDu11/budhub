"""Імпорт прайсу постачальника (Excel «Остатки») у каталог сайту.
Використання: python3 scripts/import_stock.py <файл.xlsx>
Зводить дублі за назвою, сумує залишки, рахує ціну для зареєстрованих.
ОПТ-ціни й ПІБ менеджерів постачальника на сайт НЕ потрапляють."""
import sys, json, math, re, openpyxl, collections, datetime, os

SUB = [  # (префікс групи, напрямок, підкатегорія)
 ("АГРО (КУЛЬТИВАТОРИ", "agro", "Мотоблоки і культиватори"),
 ("АГРО (ТРАКТОРИ", "agro", "Мінітрактори"),
 ("АГРО (ПРИЛАДДЯ, НАВІСКА", "agro", "Навісне обладнання"),
 ("АГРО (ПРИЛАДДЯ, ШИНИ", "agro", "Шини і колеса"),
 ("АГРО (ПРИЛАДДЯ, ДВИГУНИ", "agro", "Двигуни"),
 ("ГЕНЕРАТОРИ (ДВИГУНИ", "agro", "Двигуни"),
 ("ГЕНЕРАТОРИ", "agro", "Генератори"),
 ("МОТОПОМПИ", "agro", "Мотопомпи"),
 ("ОБПРИСКУВАЧІ (ПРИЛАДДЯ", "agro", "Приладдя для обприскувачів"),
 ("ОБПРИСКУВАЧІ (ЛІЙКИ", "agro", "Лійки"),
 ("ОБПРИСКУВАЧІ", "agro", "Обприскувачі"),
 ("МОТОКОСИ І ТРИМЕРИ (КОСИ", "agro", "Мотокоси"),
 ("МОТОКОСИ І ТРИМЕРИ (ТРИМЕРИ", "agro", "Тримери"),
 ("МОТОКОСИ І ТРИМЕРИ", "agro", "Приладдя для кос і тримерів"),
 ("ПОДРІБНЮВАЧІ", "agro", "Подрібнювачі гілок"),
 ("МОТОТЕХНІКА (МОТОЦИКЛИ", "moto", "Мотоцикли"),
 ("МОТОТЕХНІКА (КВАДРОЦИКЛИ", "moto", "Квадроцикли"),
 ("МОТОТЕХНІКА (СКУТЕРИ", "moto", "Скутери"),
 ("МОТОТЕХНІКА (ВЕЛОСКУТЕРИ", "moto", "Велоскутери"),
 ("МОТОТЕХНІКА (ТРИЦИКЛИ", "moto", "Трицикли"),
 ("МОТОТЕХНІКА (ЕКІПІРУВАННЯ", "moto", "Мотошоломи і екіпірування"),
 ("МОТОТЕХНІКА (ПРИЛАДДЯ", "moto", "Акумулятори і чохли"),
 ("ВЕЛОСИПЕДИ (АКУМУЛЯТОРНІ", "velo", "Електровелосипеди"),
 ("ВЕЛОСИПЕДИ (ЗВИЧАЙНІ ДИТЯЧІ", "velo", "Дитячі велосипеди"),
 ("ВЕЛОСИПЕДИ (ЗВИЧАЙНІ", "velo", "Велосипеди"),
 ("ВЕЛОСИПЕДИ (ПРИЛАДДЯ", "velo", "Камери, покришки, приладдя"),
 ("САМОКАТИ (АКУМУЛЯТОРНІ", "velo", "Електросамокати"),
 ("САМОКАТИ (ЕКІПІРУВАННЯ", "velo", "Захист і шоломи"),
 ("САМОКАТИ", "velo", "Самокати"),
]
BRAND_FIX = {"ФОРТЕ": "FORTE", "Х-TREME": "X-TREME", "GH": "GRUNHELM"}
DISCOUNT, MIN_MARKUP = 0.10, 1.05  # −10% для зареєстрованих, але не нижче ОПТ +5%

def num(v): return v if isinstance(v, (int, float)) else None

def main(path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb.worksheets[0]
    title = next(ws.iter_rows(min_row=2, max_row=2, values_only=True))[0] or ""
    hdr = next(ws.iter_rows(min_row=4, max_row=4, values_only=True))
    stock_cols = [i for i, h in enumerate(hdr) if i >= 15 and h]
    groups = collections.defaultdict(list)
    for r in ws.iter_rows(min_row=6, values_only=True):
        if r[4] is None or not r[0] or "НЕ ПРОДАЖА" in r[0]: continue
        m = next((s for s in SUB if r[0].startswith(s[0])), None)
        if not m: continue
        groups[(m[1], (r[5] or "").strip())].append((r, m))
    out = collections.defaultdict(list)
    for (d, name), rows in groups.items():
        main_r = next((x for x, _ in rows if x[9] != "+"), rows[0][0])
        sub = rows[0][1][2]
        rrc, opt, sale = num(main_r[11]), num(main_r[12]), num(main_r[13])
        if not rrc: continue
        qty = sum(num(x[14]) or 0 for x, _ in rows)
        wh = len({i for x, _ in rows for i in stock_cols if (num(x[i]) or 0) > 0})
        price = sale if sale and sale < rrc else rrc
        reg = round(price * (1 - DISCOUNT))
        if opt: reg = max(reg, math.ceil(opt * MIN_MARKUP))
        reg = min(reg, round(price))
        brand = rows[0][0][0].rsplit(" - ", 1)[-1].strip() if " - " in rows[0][0][0] else ""
        brand = BRAND_FIX.get(brand, brand)
        out[d].append({"c": main_r[4], "n": name, "d": (main_r[6] or "").strip(), "s": sub, "b": brand.title() if brand.isupper() and len(brand) > 3 else brand,
                       "p": round(rrc), "sp": round(sale) if sale and sale < rrc else 0, "r": reg, "q": int(qty), "w": wh, "co": (main_r[7] or "").strip()})
    os.makedirs("public/data", exist_ok=True)
    stamp = re.sub(r"[^0-9_]", "", title).strip("_") or datetime.date.today().strftime("%d_%m_%Y")
    meta = {"source": title, "updated": stamp.replace("_", "."), "counts": {}}
    for d, items in out.items():
        items.sort(key=lambda x: (x["s"], -x["q"], x["n"]))
        json.dump(items, open(f"public/data/{d}.json", "w"), ensure_ascii=False, separators=(",", ":"))
        meta["counts"][d] = len(items)
    json.dump(meta, open("public/data/meta.json", "w"), ensure_ascii=False)
    print(meta)

if __name__ == "__main__":
    main(sys.argv[1])
