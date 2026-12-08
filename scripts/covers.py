"""Pick a cover photo for every catalog section and subcategory: the most popular product that has a photo.
Writes public/data/covers.json: {section: {"_": img, subcategory: img}}. Run after import or photo updates."""
import json, glob, os
D = "public/data"
SKIP = {"meta.json", "media.json", "media-full.json", "search.json", "promo.json", "new.json", "hits.json", "desc.json", "bp-raw.json", "covers.json"}
media = json.load(open(f"{D}/media.json"))
# hand-picked covers where the most popular product is not typical for the section
PICK = {"gen": 44907, "climate": 131290, "transport": 146827, "tools": 138116}
out = {}
for f in sorted(glob.glob(f"{D}/*.json")):
    if os.path.basename(f) in SKIP: continue
    d = os.path.basename(f)[:-5]
    items = sorted((x for x in json.load(open(f)) if str(x["c"]) in media), key=lambda x: (-x["w"], -x["q"]))
    c = {}
    for x in items:
        img = media[str(x["c"])]["i"][0]
        c.setdefault("_", img)
        c.setdefault(x["s"], img)
    if d in PICK and str(PICK[d]) in media: c["_"] = media[str(PICK[d])]["i"][0]
    out[d] = c
json.dump(out, open(f"{D}/covers.json", "w"), ensure_ascii=False, separators=(",", ":"))
print({k: len(v) for k, v in out.items()})
