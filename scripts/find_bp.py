"""
Photos from budpostach.ua (our supplier) for products that still have none: budpostach keeps adding photos
after our first import. Search budpostach by our product code, open the product page and take its photos
only if the page's «Код товару» is exactly our code. Run: python scripts/find_bp.py [limit] [--retry]
(--retry also re-checks codes budpostach had no photo for last time).
"""
import json, re, sys, glob, concurrent.futures as cf
import requests

S = requests.Session(); S.headers["User-Agent"] = "Mozilla/5.0 (compatible; DIYA-TORG photo import; +https://www.diyatorg.com)"
args = [a for a in sys.argv[1:] if not a.startswith("--")]
LIMIT = int(args[0]) if args else 10**6
RETRY = "--retry" in sys.argv
media = json.load(open("public/data/media.json"))
queue = json.load(open("photos/queue.json"))
done = json.load(open("photos/done.json"))


def find(code):
    try:
        h = S.get("https://budpostach.ua/search/", params={"search": code}, timeout=30).text
    except Exception:
        return code, None
    links = list(dict.fromkeys(re.findall(r'href="(https://budpostach\.ua/product/[^"#]+/)"', h)))[:3]
    for url in links:
        try:
            p = S.get(url, timeout=30).text
        except Exception:
            continue
        m = re.search(r"Код товару:</div>\s*(\d+)\s*<", p)
        if not m or m.group(1) != code:
            continue
        og = re.search(r'og:image" content="(https://budpostach\.ua/image/cache/catalog/easyphoto/(\d+)/[^"]+)"', p)
        if not og:
            return code, None
        folder = og.group(2)
        imgs = list(dict.fromkeys(re.findall(rf'https://budpostach\.ua/image/cache/catalog/easyphoto/{folder}/[^"\']+-1200x1200\.(?:jpe?g|png|webp)', p)))
        return code, ({"src": url, "img": imgs[:5]} if imgs else None)
    return code, None


todo = []
for f in glob.glob("public/data/*.json"):
    try:
        d = json.load(open(f))
    except Exception:
        continue
    if not (isinstance(d, list) and d and isinstance(d[0], dict) and "q" in d[0]):
        continue
    for x in d:
        c = str(x["c"])
        tried = done.get(c, {}).get("src") == "budpostach.ua"
        if c not in media and c not in queue and (RETRY or not tried) and not done.get(c, {}).get("n"):
            todo.append(c)
todo = list(dict.fromkeys(todo))[:LIMIT]
found = 0
with cf.ThreadPoolExecutor(12) as ex:
    for i, (code, job) in enumerate(ex.map(find, todo)):
        if job:
            queue[code] = job; found += 1
        elif code not in done:
            done[code] = {"src": "budpostach.ua", "n": 0}
        if i % 200 == 199:
            print(f"{i + 1}/{len(todo)} found {found}", flush=True)
            json.dump(queue, open("photos/queue.json", "w"), ensure_ascii=False, indent=1); json.dump(done, open("photos/done.json", "w"), ensure_ascii=False, indent=1)
json.dump(queue, open("photos/queue.json", "w"), ensure_ascii=False, indent=1)
json.dump(done, open("photos/done.json", "w"), ensure_ascii=False, indent=1)
print(f"checked {len(todo)}, found {found}")
