"""Імпорт прайсу постачальника (Excel «Остатки») у каталог сайту.
Використання: python3 scripts/import_stock.py <файл.xlsx>
Зводить дублі за назвою, сумує залишки, рахує ціну для зареєстрованих.
ОПТ-ціни й ПІБ менеджерів постачальника на сайт НЕ потрапляють."""
import sys, json, math, re, openpyxl, collections, datetime, os

TAX = json.load(open(os.path.join(os.path.dirname(__file__), "..", "lib", "taxonomy.json")))
# (префікс групи постачальника, категорія, підкатегорія) — найдовший префікс перемагає
SUB = sorted(((g, c["id"], sb["n"]) for c in TAX["cats"] for sb in c["subs"] for g in sb["g"]), key=lambda x: -len(x[0]))
AUTO = sorted(((g, c["id"]) for c in TAX["cats"] for g in c.get("auto", [])), key=lambda x: -len(x[0]))

def nice(t):
    t = re.sub(r"\s+", " ", t).strip(" .,-")
    return t[:1].upper() + t[1:].lower() if t else t

def auto_sub(group, cid):
    top = re.split(r" \(| - ", group)[0].strip()
    m = re.search(r"\(([^()]+)\)", group)
    if cid == "hand" and top.startswith("РІ."):
        return nice(top[3:])
    if top == "ВМ" and not m:
        return "Витратні матеріали"
    if m:
        return nice(m.group(1).split(",")[0])
    return nice(top.split(".")[-1])

SKIP_FILES = {"media.json", "media-full.json", "desc.json", "bp-raw.json", "covers.json", "search.json", "promo.json", "new.json", "hits.json", "meta.json"}
HIDDEN = {c["id"] for c in TAX["cats"] if c.get("hidden")}  # розділи, які поки не показуємо

def classify(group):
    m = next((x for x in SUB if group.startswith(x[0])), None)
    if m: return m[1], m[2]
    a = next((x for x in AUTO if group.startswith(x[0])), None)
    if a: return a[1], auto_sub(group, a[1])
    return None
BRAND_FIX = {"ФОРТЕ": "FORTE", "Х-TREME": "X-TREME", "GH": "GRUNHELM"}
MARKUP = 1.0  # ціна на сайті = ціна optbudtorg, без націнки (рішення партнерів 09.12)

def num(v): return v if isinstance(v, (int, float)) else None

def main(path):
    """Import the supplier's «Остатки» xlsx file."""
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb.worksheets[0]
    title = next(ws.iter_rows(min_row=2, max_row=2, values_only=True))[0] or ""
    hdr = next(ws.iter_rows(min_row=4, max_row=4, values_only=True))
    stock_cols = [i for i, h in enumerate(hdr) if i >= 15 and h]
    build(ws.iter_rows(min_row=6, values_only=True), stock_cols, title)

def prev_popularity():
    """Warehouse counts from the last import: the online catalog gives stock totals only, not per warehouse."""
    w = {}
    for f in os.listdir("public/data"):
        if not f.endswith(".json") or f in SKIP_FILES: continue
        try:
            for x in json.load(open(os.path.join("public/data", f))): w[x["c"]] = (x.get("w", 1), x.get("d", ""))
        except Exception: pass
    return w

def build(rows, stock_cols, title, keep_w=False):
    """rows: tuples laid out as the xlsx columns (group, -, -, manager, code, name, full name, country, pack, torg, sale flag, RRC, OPT, sale price, total stock, warehouses…)."""
    old_w = prev_popularity() if keep_w else {}
    groups = collections.defaultdict(list)
    for r in rows:
        if r[4] is None or not r[0]: continue
        k = classify(r[0].replace("НЕ ПРОДАЖА", "").strip(" -")) or classify(r[0])
        if not k and "НЕ ПРОДАЖА" in r[0]:  # spare parts lists: АГРО / МОТОТЕХНІКА (НЕ ПРОДАЖА, КОМПЛЕКТАЦІЯ)
            k = {"АГРО": ("agro", ""), "МОТОТЕХНІКА": ("transport", "")}.get(r[0].split(" (")[0].strip())
        if not k or k[0] in HIDDEN: continue
        groups[(k[0], (r[5] or "").strip())].append((r, (None, k[0], k[1])))
    out = collections.defaultdict(list)
    for (d, name), rows in groups.items():
        main_r = next((x for x, _ in rows if x[9] != "+"), rows[0][0])
        sub = rows[0][1][2] or "Запчастини та комплектуючі"
        rrc, opt, sale = num(main_r[11]), num(main_r[12]), num(main_r[13])
        # no price or «НЕ ПРОДАЖА»: still shown, with an «Уточнити ціну» button (partners decided 09.12)
        ask = (not rrc and not opt) or any("НЕ ПРОДАЖА" in x[0] for x, _ in rows)
        qty = sum(num(x[14]) or 0 for x, _ in rows)
        wh = len({i for x, _ in rows for i in stock_cols if (num(x[i]) or 0) > 0})
        if keep_w: wh = old_w.get(main_r[4], (1 if qty > 0 else 0, ""))[0]
        base = 0 if ask else (math.ceil(opt * MARKUP) if opt else round(rrc))
        sale_p = round(sale) if sale and base and sale < base else 0
        reg = sale_p or base
        brand = rows[0][0][0].rsplit(" - ", 1)[-1].strip() if " - " in rows[0][0][0] else ""
        brand = BRAND_FIX.get(brand, brand)
        out[d].append({"c": main_r[4], "n": name, "d": (old_w.get(main_r[4], (0, ""))[1] if keep_w else "") or (main_r[6] or "").strip(), "s": sub, "b": brand.title() if brand.isupper() and len(brand) > 3 else brand,
                       "p": base, "sp": sale_p, "r": reg, "q": int(qty), "w": wh, "co": (main_r[7] or "").strip(), **({"z": 1} if any(x[10] == "+" for x, _ in rows) and base else {})})
    os.makedirs("public/data", exist_ok=True)
    stamp = re.sub(r"[^0-9_]", "", title).strip("_") or datetime.date.today().strftime("%d_%m_%Y")
    meta = {"source": title, "updated": stamp.replace("_", "."), "counts": {}}
    for f in os.listdir("public/data"):
        if f.endswith(".json") and f not in SKIP_FILES: os.remove(os.path.join("public/data", f))
    # дрібні підкатегорії (менше 3 товарів) у розділах з автоматичним деревом зводимо в «Інше»
    autos = {c["id"] for c in TAX["cats"] if c.get("auto")}
    for d, items in out.items():
        if d not in autos: continue
        cnt = collections.Counter(x["s"] for x in items)
        for x in items:
            if cnt[x["s"]] < 3: x["s"] = "Інше"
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
    # готові добірки для головної, акцій і новинок, щоб не вантажити весь каталог
    flat = [dict(x, k=d) for d, items in out.items() for x in items if x["q"] > 0 and x["p"] > 0]
    pick = lambda xs, n: [{k: v for k, v in x.items()} for x in xs[:n]]
    json.dump(pick(sorted([x for x in flat if x.get("z") or x["sp"]], key=lambda x: (-x["w"], -x["q"])), 400), open("public/data/promo.json", "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(pick(sorted(flat, key=lambda x: -x["c"]), 200), open("public/data/new.json", "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(pick(sorted(flat, key=lambda x: (-x["w"], -x["q"])), 300), open("public/data/hits.json", "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(meta, open("public/data/meta.json", "w"), ensure_ascii=False)
    print(meta)

if __name__ == "__main__":
    if sys.argv[1] == "--rows":  # rows prepared by fetch_opt.py from the online catalog
        data = json.load(open(sys.argv[2]))
        build(data["rows"], [15, 16, 17], data["title"], keep_w=True)
    else:
        main(sys.argv[1])
