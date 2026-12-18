"""
Official Distar photos (distar.ua, the manufacturer's own shop) for our Distar products without photos.
A product is matched only when every Latin/size token of our name (e.g. DDR-V, 06x30xS10, Keramik, Pro)
is in the product address on distar.ua, and exactly one product matches — otherwise it is skipped.
Run: python scripts/find_distar.py [limit]
"""
import json, re, sys, glob, concurrent.futures as cf
import requests

S = requests.Session(); S.headers["User-Agent"] = "Mozilla/5.0 (compatible; DIYA-TORG photo import; +https://www.diyatorg.com)"
LIMIT = int(sys.argv[1]) if len(sys.argv) > 1 else 400
media = json.load(open("public/data/media.json"))
queue = json.load(open("photos/queue.json"))
done = json.load(open("photos/done.json"))
SKIP = {"distar", "pro", "baumesser", "hard", "max", "plus", "eco", "standard"}


def tokens(name):
    n = name.lower().replace("(distar)", " ").replace("ø", " ").replace("×", "x").replace("х", "x")
    t = re.findall(r"[a-z0-9]+(?:[-.][a-z0-9]+)*", n)
    return [x.replace(".", "-") for x in t if not x.isdigit() or len(x) >= 3]


def find(item):
    code, name = item
    tk = tokens(name)
    key = [x for x in tk if re.search(r"\d", x) or x not in SKIP]
    if len(key) < 2:
        return code, None
    q = " ".join(t for t in tk if t not in ("distar", "baumesser"))[:60]
    try:
        h = S.get("https://distar.ua/search", params={"q": q}, timeout=25).text
    except Exception:
        return code, None
    slugs = sorted(set(re.findall(r'href="https://distar\.ua/product/([a-z0-9-]+)"', h)))
    def ok(s):
        parts = "-" + s + "-"
        return all(("-" + t + "-") in parts or (t in s and "x" in t) for t in key)
    hit = [s for s in slugs if ok(s)]
    base = [s for s in hit if not re.search(r"-\d$", s)]
    if len(base) == 1:
        hit = base
    if len(hit) != 1:
        return code, None
    url = f"https://distar.ua/product/{hit[0]}"
    try:
        p = S.get(url, timeout=25).text
    except Exception:
        return code, None
    imgs = []
    for u in re.findall(r'src="(/uploads/product_galleries/[0-9a-f]{2}/[0-9a-f]{2}/g[0-9a-z]+_[0-9a-f]+\.(?:jpg|jpeg|png|webp))"', p):
        if u not in imgs:
            imgs.append("https://distar.ua" + u)
    return code, ({"src": url, "img": imgs[:4]} if imgs else None)


items = {}
for f in glob.glob("public/data/*.json"):
    try:
        d = json.load(open(f))
    except Exception:
        continue
    if not (isinstance(d, list) and d and isinstance(d[0], dict) and "q" in d[0]):
        continue
    for x in d:
        c = str(x["c"])
        if x.get("b") == "Distar" and c not in media and c not in queue and c not in done:
            items[c] = x["n"]
todo = list(items.items())[:LIMIT]
found = 0
with cf.ThreadPoolExecutor(4) as ex:
    for code, job in ex.map(find, todo):
        if job:
            queue[code] = job; found += 1
        else:
            done[code] = {"src": "distar.ua", "n": 0}
json.dump(queue, open("photos/queue.json", "w"), ensure_ascii=False, indent=1)
json.dump(done, open("photos/done.json", "w"), ensure_ascii=False, indent=1)
print(f"checked {len(todo)}, found {found}")
