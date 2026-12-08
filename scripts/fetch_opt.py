"""Fetch the supplier's live catalog from optbudtorg.org and save it as rows for import_stock.py.
Login comes from the OPT_LOGIN / OPT_PASSWORD environment variables (GitHub secrets), never from the code.
Usage: python scripts/fetch_opt.py /tmp/opt_rows.json"""
import json, os, sys, time, datetime
import requests

BASE = "https://optbudtorg.org/api"
out_path = sys.argv[1] if len(sys.argv) > 1 else "/tmp/opt_rows.json"
login, password = os.environ.get("OPT_LOGIN"), os.environ.get("OPT_PASSWORD")
if not login or not password:
    sys.exit("OPT_LOGIN / OPT_PASSWORD не задані в секретах GitHub — оновлення пропущено")

S = requests.Session()
S.headers["User-Agent"] = "budhub-price-sync/1.0"
r = S.post(f"{BASE}/login", json={"login": login, "password": password}, timeout=30)
if r.status_code != 200:
    sys.exit(f"Вхід на optbudtorg не вдався: {r.status_code}")

def page(n):
    for attempt in range(4):
        try:
            r = S.get(f"{BASE}/products", params={"page": n, "sort": "code", "q": "", "instock": 0, "grp": "__all"}, timeout=30)
            r.raise_for_status()
            return r.json()
        except Exception:
            time.sleep(2 + attempt * 3)
    raise SystemExit(f"Сторінка {n} не завантажилась")

first = page(1)
pages, items = first["pages"], list(first["items"])
for n in range(2, pages + 1):
    items += page(n)["items"]
    time.sleep(0.15)  # gentle on the supplier's server

rows = []
for x in items:
    grp, sub, brand = (x.get("grp") or "").strip(), (x.get("sub") or "").strip(), (x.get("brand") or "").strip()
    group = grp + (f" ({sub})" if sub else "") + (f" - {brand}" if brand else "")
    cols = x.get("cols") or {}
    # same column layout as the «Остатки» xlsx; the manager column (3) stays empty on purpose
    rows.append([group, None, None, None, int(x["code"]), x["name"], x["name"], x.get("country") or "", x.get("pack_qty"),
                 "+" if x.get("torg") else None, "+" if x.get("sale") else None,
                 x.get("rrc"), x.get("opt"), x.get("sale_price"), x.get("total") or 0,
                 cols.get("1"), cols.get("2"), cols.get("3")])

if len(rows) < 0.8 * first.get("total", len(rows)):
    sys.exit(f"Отримано лише {len(rows)} з {first.get('total')} товарів — оновлення скасовано, щоб не зіпсувати каталог")
now = datetime.datetime.utcnow() + datetime.timedelta(hours=2)
json.dump({"title": now.strftime("Остатки %d_%m_%Y"), "rows": rows}, open(out_path, "w"), ensure_ascii=False)
print("товарів", len(rows), "сторінок", pages)
