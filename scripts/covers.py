"""Pick a cover photo for every catalog section and subcategory and make a crisp trimmed thumbnail for it.
Prefers a popular product whose name matches the subcategory name (supplier groups sometimes hold stray items).
Writes public/data/covers.json: {section: {"_": img, subcategory: img}} and public/img/t/*.webp. Run after import or photo updates."""
import json, glob, os, re
from PIL import Image, ImageChops
D = "public/data"
T = "public/img/t"
SKIP = {"meta.json", "media.json", "media-full.json", "search.json", "promo.json", "new.json", "hits.json", "desc.json", "bp-raw.json", "covers.json"}
media = json.load(open(f"{D}/media.json"))
# hand-picked covers where the most popular product is not typical for the section
PICK = {"gen": 44907, "climate": 131290, "transport": 146827, "tools": 138116}
os.makedirs(T, exist_ok=True)

def stems(s):
    return [w[:5] for w in re.findall(r"[а-яіїєґa-z]{4,}", s.lower())]

def thumb(src):
    """Trim white margins, pad to a square and save a 320px WebP so small tiles look sharp and full."""
    if not src.startswith("/"): return src
    name = os.path.basename(src)
    out = f"{T}/{name}"
    if not os.path.exists(out):
        try:
            im = Image.open("public" + src).convert("RGB")
            bg = Image.new("RGB", im.size, (255, 255, 255))
            box = ImageChops.difference(im, bg).convert("L").point(lambda p: 255 if p > 18 else 0).getbbox()
            if box: im = im.crop(box)
            side = int(max(im.size) * 1.06)
            sq = Image.new("RGB", (side, side), (255, 255, 255))
            sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
            sq.resize((320, 320), Image.LANCZOS).save(out, "WEBP", quality=86)
        except Exception as e:
            print("thumb fail", src, e); return src
    return "/img/t/" + name

out = {}
for f in sorted(glob.glob(f"{D}/*.json")):
    if os.path.basename(f) in SKIP: continue
    d = os.path.basename(f)[:-5]
    items = sorted((x for x in json.load(open(f)) if str(x["c"]) in media), key=lambda x: (-x["w"], -x["q"]))
    c, by = {}, {}
    for x in items:
        c.setdefault("_", media[str(x["c"])]["i"][0])
        by.setdefault(x["s"], []).append(x)
    for s, xs in by.items():
        st = stems(s)
        hit = next((x for x in xs if st and any(t in x["n"].lower() for t in st)), xs[0])
        c[s] = media[str(hit["c"])]["i"][0]
    if d in PICK and str(PICK[d]) in media: c["_"] = media[str(PICK[d])]["i"][0]
    out[d] = {k: thumb(v) for k, v in c.items()}
json.dump(out, open(f"{D}/covers.json", "w"), ensure_ascii=False, separators=(",", ":"))
print({k: len(v) for k, v in out.items()})
