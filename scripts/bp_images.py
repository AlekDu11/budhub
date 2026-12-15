"""Copy product photos to our own site: download from budpostach, resize to max 800px, save as WebP in public/img/p.
Rewrites photo paths in media-full.json / media.json to /img/p/{code}-{n}.webp. Skips photos already copied."""
import json, os, io, sys, concurrent.futures as cf
import requests
from PIL import Image

D = "public/data"; OUT = "public/img/p"; MAXN = int(sys.argv[1]) if len(sys.argv) > 1 else 3
os.makedirs(OUT, exist_ok=True)
full = json.load(open(f"{D}/media-full.json"))
base = full.get("_base", "")
S = requests.Session(); S.headers["User-Agent"] = "Mozilla/5.0 Chrome/131"

def conv(code, k, src):
    dst = f"{OUT}/{code}-{k}.webp"
    if src.startswith("/img/"): return src
    if os.path.exists(dst): return "/" + dst.removeprefix("public/")
    url = src if src.startswith("http") else base + src
    try:
        im = Image.open(io.BytesIO(S.get(url, timeout=30).content))
        # transparent photos go on white: a plain RGB conversion would turn the background black
        if im.mode in ("RGBA", "LA", "P"):
            im = im.convert("RGBA"); bg = Image.new("RGBA", im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg
        im = im.convert("RGB")
        im.thumbnail((800, 800))
        im.save(dst, "WEBP", quality=72, method=6)
        return "/" + dst.removeprefix("public/")
    except Exception:
        return None

# subcategory pictures of the catalog menu (lib/taxonomy.json)
TAX = "lib/taxonomy.json"; tax = json.load(open(TAX)); os.makedirs("public/img/cat", exist_ok=True)
for cat in tax["cats"]:
    for sb in cat.get("subs", []):
        src = sb.get("img", "")
        if not src or src.startswith("/"): continue
        dst = "public/img/cat/" + os.path.basename(src).rsplit(".", 1)[0] + ".webp"
        try:
            if not os.path.exists(dst):
                im = Image.open(io.BytesIO(S.get(src if src.startswith("http") else tax["base"] + src, timeout=30).content)).convert("RGBA")
                im.save(dst, "WEBP", quality=80, method=6)
            sb["img"] = "/" + dst.removeprefix("public/")
        except Exception as e:
            print("cat img failed", src, e)
json.dump(tax, open(TAX, "w"), ensure_ascii=False, indent=1)

jobs = [(c, k, s) for c, v in full.items() if c != "_base" for k, s in enumerate(v["i"][:MAXN])]
res = {}
with cf.ThreadPoolExecutor(12) as ex:
    for (c, k, s), r in zip(jobs, ex.map(lambda j: conv(*j), jobs)):
        res.setdefault(c, []).append(r)
for c, v in full.items():
    if c == "_base": continue
    v["i"] = [x for x in res.get(c, []) if x]
full = {c: v for c, v in full.items() if c == "_base" or v["i"]}
json.dump(full, open(f"{D}/media-full.json", "w"), ensure_ascii=False, separators=(",", ":"))
slim = {k: (v if k == "_base" else {"i": v["i"][:1]}) for k, v in full.items()}
json.dump(slim, open(f"{D}/media.json", "w"), ensure_ascii=False, separators=(",", ":"))
total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
print("products", len(full) - 1, "files", len(os.listdir(OUT)), "MB", round(total / 1e6, 1))
