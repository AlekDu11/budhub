"""Merge budpostach export (photos, characteristics, descriptions) into public/data.
media.json (client): {code: {i:[...], ch:[[k,v],...]}}; desc.json (server only): {code: text}."""
import json, sys, glob, os
src = json.load(open(sys.argv[1]))
D = "public/data"
active = set()
for f in glob.glob(f"{D}/*.json"):
    if os.path.basename(f) in {"meta.json", "media.json", "search.json", "promo.json", "new.json", "hits.json", "desc.json", "media-full.json", "bp-raw.json", "covers.json"}: continue
    active |= {str(it["c"]) for it in json.load(open(f))}
media = json.load(open(f"{D}/media-full.json" if os.path.exists(f"{D}/media-full.json") else f"{D}/media.json"))
desc = json.load(open(f"{D}/desc.json")) if os.path.exists(f"{D}/desc.json") else {}
n = 0
for k, v in src.items():
    if k not in active or v.get("miss") or not v.get("i"): continue
    if k in media and media[k]["i"] and media[k]["i"][0].startswith("/"): continue  # already hosted on our site
    media[k] = {"i": v["i"][:5], "ch": [x for x in v.get("ch", []) if len(x) == 2][:14]}
    if len(v.get("d", "")) > 60: desc[k] = v["d"]
    n += 1
media = {k: v for k, v in media.items() if k == "_base" or k in active}
json.dump(media, open(f"{D}/media-full.json", "w"), ensure_ascii=False, separators=(",", ":"))
# slim copy for the browser: first photo only (cards, search, cart)
slim = {k: (v if k == "_base" else {"i": v["i"][:1]}) for k, v in media.items()}
json.dump(slim, open(f"{D}/media.json", "w"), ensure_ascii=False, separators=(",", ":"))
json.dump(desc, open(f"{D}/desc.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("merged", n, "media total", len(media) - 1, "desc", len(desc))
