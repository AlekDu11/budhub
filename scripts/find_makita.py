"""
Find official Makita photos for our Makita products that have none, and put them in photos/queue.json.
Source: the product page on makita.ua (Makita Ukraine) — its pictures are served from Makita's own media
server (si.makitamedia.com). A product is matched only when the page title starts with the exact model code
taken from our product name, so a wrong photo can't slip in. Run: python scripts/find_makita.py [limit]
"""
import json, re, sys, glob, concurrent.futures as cf
import requests

S = requests.Session(); S.headers["User-Agent"] = "Mozilla/5.0 (compatible; DIYA-TORG photo import; +https://www.diyatorg.com)"
LIMIT = int(sys.argv[1]) if len(sys.argv) > 1 else 200
media = json.load(open("public/data/media.json"))
queue = json.load(open("photos/queue.json"))
done = json.load(open("photos/done.json"))

MODEL = re.compile(r"\b(\d{6}-\d|[A-Z]-\d{4,5}(?:-\d+)?|[A-Z]{1,5}\d{2,5}[A-Z0-9]*)\b")


def candidates(name):
    out = []
    for m in MODEL.findall(name.upper()):
        if m in ("MAKITA", "SDS") or re.fullmatch(r"[A-Z]\d{1,2}", m) or re.fullmatch(r"M\d{1,2}", m):
            continue
        out.append(m)
    return out


def find(item):
    code, name = item
    for m in candidates(name):
        try:
            r = S.get(f"https://www.makita.ua/product/{m.lower()}.html", timeout=25)
        except Exception:
            continue
        if r.status_code != 200:
            continue
        t = re.search(r"<title>([^<]*)", r.text)
        if not t or not t.group(1).strip().upper().startswith(m + " "):
            continue
        imgs = []
        for u in re.findall(r'https://si\.makitamedia\.com/images/1_makita/(?:10[12]_[a-z]+/10[12]04_JPG_Product|106_detail/\d+_[a-z]/JPG_product)/[^"\']+\.jpg', r.text, re.I):
            if u not in imgs:
                imgs.append(u.replace(" ", "%20"))
        if imgs:
            return code, {"src": r.url, "img": imgs[:4], "model": m}
    return code, None


items = []
for f in glob.glob("public/data/*.json"):
    try:
        d = json.load(open(f))
    except Exception:
        continue
    if not (isinstance(d, list) and d and isinstance(d[0], dict) and "q" in d[0]):
        continue
    for x in d:
        c = str(x["c"])
        if x.get("b") == "Makita" and c not in media and c not in queue and c not in done:
            items.append((c, x["n"]))
items = list(dict(items).items())[:LIMIT]
found = 0
with cf.ThreadPoolExecutor(6) as ex:
    for code, job in ex.map(find, items):
        if job:
            queue[code] = job; found += 1
        else:
            done[code] = {"src": "makita.ua", "n": 0}
json.dump(queue, open("photos/queue.json", "w"), ensure_ascii=False, indent=1)
json.dump(done, open("photos/done.json", "w"), ensure_ascii=False, indent=1)
print(f"checked {len(items)}, found {found}")
