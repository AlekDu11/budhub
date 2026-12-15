"""Pick a cover photo for every catalog section and subcategory and make a crisp trimmed thumbnail for it.
Prefers a popular product whose name matches the subcategory name (supplier groups sometimes hold stray items).
Writes public/data/covers.json: {section: {"_": img, subcategory: img}} and public/img/t/*.webp. Run after import or photo updates."""
import json, glob, os, re
from PIL import Image, ImageChops
D = "public/data"
T = "public/img/t"
SKIP = {"meta.json", "media.json", "media-full.json", "search.json", "promo.json", "new.json", "hits.json", "desc.json", "bp-raw.json", "covers.json", "small-img.json"}
media = json.load(open(f"{D}/media.json"))
# hand-picked covers where the most popular product is not typical for the section
PICK = {"gen": 44907, "climate": 131290, "transport": 146827, "tools": 138116}
# hand-picked subcategory tiles (partners' requests): section -> subcategory -> code
SUBPICK = {"transport": {"Квадроцикли": 161952}}

def quality(src):
    """How good a photo looks on a small tile: clean white background, the product filling the frame, enough pixels. 0..1"""
    if not src.startswith("/"): return 0
    try:
        im = white(Image.open("public" + src))
    except Exception:
        return 0
    w, h = im.size
    if min(w, h) < 400: return 0
    sm = im.resize((64, 64))
    px = sm.load()
    border = [px[x, y] for x in range(64) for y in (0, 63)] + [px[x, y] for y in range(64) for x in (0, 63)]
    white = sum(1 for r, g, b in border if r > 235 and g > 235 and b > 235) / len(border)
    bg = Image.new("RGB", im.size, (255, 255, 255))
    box = ImageChops.difference(im, bg).convert("L").point(lambda p: 255 if p > 18 else 0).getbbox()
    if not box: return 0
    bw, bh = box[2] - box[0], box[3] - box[1]
    fill = (bw * bh) / (max(bw, bh) ** 2)  # a squarish product fills a square tile better
    return white * 0.6 + fill * 0.3 + min(1, min(w, h) / 800) * 0.1
os.makedirs(T, exist_ok=True)

def stems(s):
    return [w[:5] for w in re.findall(r"[а-яіїєґa-z]{4,}", s.lower())]

def white(im):
    """Photos with a transparent background go on white (a plain RGB conversion turns transparency black)."""
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
        bg.alpha_composite(im)
        return bg.convert("RGB")
    return im.convert("RGB")

def thumb(src):
    """Trim white margins, pad to a square and save a 320px WebP so small tiles look sharp and full."""
    if not src.startswith("/"): return src
    name = os.path.basename(src)
    out = f"{T}/{name}"
    if not os.path.exists(out) or os.environ.get("REDO"):
        try:
            im = white(Image.open("public" + src))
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
        typical = [x for x in xs if st and any(t in x["n"].lower() for t in st)] or xs
        # among the 12 most popular typical products, the one whose photo looks best on a tile
        # keep the most popular typical product unless its photo is poor on a tile and another one is clearly better
        cand = typical[:12]
        hit = cand[0]
        q0 = quality(media[str(hit["c"])]["i"][0])
        if q0 < 0.75:
            best = max(cand, key=lambda x: (quality(media[str(x["c"])]["i"][0]), -cand.index(x)))
            if quality(media[str(best["c"])]["i"][0]) > q0 + 0.15: hit = best
        pick = SUBPICK.get(d, {}).get(s)
        if pick and str(pick) in media: hit = {"c": pick}
        c[s] = media[str(hit["c"])]["i"][0]
    if d in PICK and str(PICK[d]) in media: c["_"] = media[str(PICK[d])]["i"][0]
    out[d] = {k: thumb(v) for k, v in c.items()}
json.dump(out, open(f"{D}/covers.json", "w"), ensure_ascii=False, separators=(",", ":"))
print({k: len(v) for k, v in out.items()})
