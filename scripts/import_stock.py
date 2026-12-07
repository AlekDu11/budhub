"""Імпорт прайсу постачальника (Excel «Остатки») у каталог сайту.
Використання: python3 scripts/import_stock.py <файл.xlsx>
Зводить дублі за назвою, сумує залишки, рахує ціну для зареєстрованих.
ОПТ-ціни й ПІБ менеджерів постачальника на сайт НЕ потрапляють."""
import sys, json, math, re, openpyxl, collections, datetime, os

TAX = json.load(open(os.path.join(os.path.dirname(__file__), "..", "lib", "taxonomy.json")))
# (префікс групи постачальника, категорія, підкатегорія) — найдовший префікс перемагає
SUB = sorted(((g, c["id"], sb["n"]) for c in TAX["cats"] for sb in c["subs"] for g in sb["g"]), key=lambda x: -len(x[0]))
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
    for f in os.listdir("public/data"):
        if f.endswith(".json") and f not in ("media.json", "search.json"): os.remove(os.path.join("public/data", f))
    meta["subs"] = {}
    for d, items in out.items():
        meta["subs"][d] = dict(collections.Counter(x["s"] for x in items))
        items.sort(key=lambda x: (x["s"], -x["q"], x["n"]))
        json.dump(items, open(f"public/data/{d}.json", "w"), ensure_ascii=False, separators=(",", ":"))
        meta["counts"][d] = len(items)
    # компактний індекс для пошуку: [код, розділ, назва, підкатегорія, ціна, стара ціна, є в наявності]
    idx = [[x["c"], d, re.sub(r"\s*\([^()]*\)\s*$", "", x["n"]), x["s"], x["sp"] or x["p"], x["p"] if x["sp"] else 0, 1 if x["q"] > 0 else 0]
           for d, items in out.items() for x in items]
    json.dump(idx, open("public/data/search.json", "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(meta, open("public/data/meta.json", "w"), ensure_ascii=False)
    print(meta)

if __name__ == "__main__":
    main(sys.argv[1])
