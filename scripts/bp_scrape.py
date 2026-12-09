"""Scrape photos, characteristics and descriptions from budpostach.ua for our active products.
Search by our code first; if the code differs there, search by model and require the model in the product title.
Usage: python scripts/bp_scrape.py TARGET_FOUND  -> updates public/data/bp-raw.json, then run merge_media.py"""
import json, glob, os, re, sys, concurrent.futures as cf, html
import requests, subprocess
from bs4 import BeautifulSoup

BASE = "https://budpostach.ua"
D = "public/data"
RAW = f"{D}/bp-raw.json"
SKIP = {"meta.json", "media.json", "media-full.json", "search.json", "promo.json", "new.json", "hits.json", "desc.json", "bp-raw.json", "covers.json"}
target = int(sys.argv[1]) if len(sys.argv) > 1 else 2000
S = requests.Session()
S.headers["User-Agent"] = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36"

def model(n):
    part = n.split(" - ", 1)[1] if " - " in n else n
    part = re.sub(r"\([^()]*\)\s*$", "", part)
    toks = [t.strip(",.") for t in part.split()]
    toks = [t for t in toks if re.search(r"\d", t) and re.search(r"[A-Za-z]", t) and len(t) >= 4]
    return max(toks, key=len) if toks else ""

def get(url):
    r = S.get(url, timeout=30); r.raise_for_status(); return r.text

def links(q):
    s = BeautifulSoup(get(f"{BASE}/index.php?route=product/search&search={requests.utils.quote(q)}"), "html.parser")
    out = []
    for a in s.select('a[href*="/product/"]'):
        h = a.get("href")
        if h and h not in out: out.append(h)
    return out[:4]

def parse(url, code, mdl, name=""):
    s = BeautifulSoup(get(url), "html.parser")
    text = s.get_text("\n")
    found = (re.search(r"Код товару:\s*(\d+)", text) or [None, None])[1]
    h1 = (s.h1.get_text(" ", strip=True) if s.h1 else "").upper()
    if mdl:
        if mdl.upper() not in h1: return None
        # the model alone is not enough (a bike XB-10 vs binoculars XB-10): the product type must match too
        kind = re.findall(r"[А-ЯІЇЄҐа-яіїєґ]{4,}", name)[:1]
        if kind and kind[0].upper()[:5] not in h1: return None
    elif found != str(code): return None
    imgs = []
    for e in s.find_all(["img", "a"]):
        u = e.get("src") or e.get("data-src") or e.get("href") or ""
        if re.search(r"(easyphoto|/catalog/product|catalog/image/cache/catalog/[^/]+/)", u) and re.search(r"1200x1200|800x800", u) and not re.search(r"category|logo|theme", u):
            u = u.replace("https://budpostach.ua/image/cache/catalog/image/cache/catalog/", "")
            if u not in imgs: imgs.append(u)
    if not imgs:
        og = s.find("meta", property="og:image")
        if og: imgs = [og["content"].replace("https://budpostach.ua/image/cache/catalog/image/cache/catalog/", "")]
    ch = []
    for r in s.select(".product-info-bottom__chars-row"):
        kids = [k for k in r.children if getattr(k, "get_text", None)]
        if len(kids) >= 2:
            k, v = kids[0].get_text(" ", strip=True), kids[1].get_text("; ", strip=True).replace("• ", "")[:140]
            if k and v: ch.append([k, v])
    flat = re.sub(r"\s+", " ", text)
    desc = flat.split("Все про товар", 1)[1].split("Характеристики", 1)[0].strip()[:1500] if "Все про товар" in flat else ""
    return {"i": imgs[:5], "ch": ch, "d": desc, **({"m": 1} if mdl else {})}

def one(code, name):
    try:
        for l in links(str(code)):
            r = parse(l if l.startswith("http") else BASE + l, code, "")
            if r: return code, r
        m = model(name)
        if m:
            for l in links(m):
                r = parse(l if l.startswith("http") else BASE + l, code, m, name)
                if r: return code, r
        return code, {"miss": 1}
    except Exception as e:
        return code, None

def checkpoint(n, found):
    """Save progress to the repo so a cancelled or timed-out run loses nothing."""
    cmds = [["git", "add", RAW], ["git", "commit", "-qm", f"budpostach: перевірено ще {n}, з фото {found}"], ["git", "pull", "-q", "--rebase"], ["git", "push", "-q"]]
    for c in cmds: subprocess.run(c, check=False)

def main():
    items = {}
    for f in glob.glob(f"{D}/*.json"):
        if os.path.basename(f) in SKIP: continue
        for x in json.load(open(f)): items[str(x["c"])] = x["n"]
    raw = json.load(open(RAW)) if os.path.exists(RAW) else {}
    have = set(json.load(open(f"{D}/media-full.json")).keys()) if os.path.exists(f"{D}/media-full.json") else set()
    found = len([k for k in items if k in have or (k in raw and not raw[k].get("miss"))])
    todo = [k for k in items if k not in have and k not in raw]
    print("items", len(items), "found", found, "todo", len(todo), flush=True)
    r0 = S.get(BASE, timeout=30); print("budpostach status", r0.status_code, len(r0.text), flush=True)
    with cf.ThreadPoolExecutor(8) as ex:
        futs = {}
        it = iter(todo)
        for _ in range(16):
            k = next(it, None)
            if k: futs[ex.submit(one, k, items[k])] = k
        n = 0
        while futs and found < target:
            done, _ = cf.wait(futs, return_when=cf.FIRST_COMPLETED)
            for f in done:
                futs.pop(f); code, res = f.result()
                if res is not None:
                    raw[code] = res; n += 1
                    if not res.get("miss"): found += 1
                k = next(it, None)
                if k and found < target: futs[ex.submit(one, k, items[k])] = k
            if n and n % 100 == 0:
                print("checked", n, "found", found, flush=True)
                json.dump(raw, open(RAW, "w"), ensure_ascii=False, separators=(",", ":"))
            if n and n % 200 == 0 and os.environ.get("CI"): checkpoint(n, found)
        for f in futs: f.cancel()
    json.dump(raw, open(RAW, "w"), ensure_ascii=False, separators=(",", ":"))
    print("done found", found, flush=True)

main()
