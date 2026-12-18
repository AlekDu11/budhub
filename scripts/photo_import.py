"""
Product photos from manufacturers' official sites (Karcher, Makita, Metabo, Distar…) for products that have none.
photos/queue.json: { "<code>": { "src": "<product page on the maker's site>", "img": ["<image url>", ...] } }
Each image: downloaded, transparent background → white, centred on an 800×800 white square, saved as WebP.
Then the product gets the photos in media.json / media-full.json and leaves the queue. Run by .github/workflows/photos.yml.
"""
import io, json, os
import requests
from PIL import Image

Q = "photos/queue.json"
LOG = "photos/done.json"
H = {"User-Agent": "Mozilla/5.0 (compatible; DIYA-TORG photo import; +https://www.diyatorg.com)"}


def square(raw):
    im = Image.open(io.BytesIO(raw))
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
        bg.alpha_composite(im)
        im = bg
    im = im.convert("RGB")
    if max(im.size) < 400:  # too small to look decent on an 800×800 card (wide photos are padded with white)
        return None
    im.thumbnail((760, 760), Image.LANCZOS)
    out = Image.new("RGB", (800, 800), (255, 255, 255))
    out.paste(im, ((800 - im.width) // 2, (800 - im.height) // 2))
    return out


def main():
    q = json.load(open(Q))
    if not q:
        print("queue empty"); return
    media = json.load(open("public/data/media.json"))
    full = json.load(open("public/data/media-full.json"))
    log = json.load(open(LOG)) if os.path.exists(LOG) else {}
    ok = bad = 0
    for code, job in list(q.items()):
        paths = []
        for i, url in enumerate(job.get("img", [])[:4]):
            try:
                r = requests.get(url, headers=H, timeout=40)
                r.raise_for_status()
                im = square(r.content)
                if not im: continue
                p = f"/img/p/{code}-{len(paths)}.webp"
                im.save("public" + p, "WEBP", quality=80, method=5)
                paths.append(p)
            except Exception as e:
                print("fail", code, url, e)
        if paths:
            full.setdefault(code, {})["i"] = paths
            media[code] = {"i": paths}
            log[code] = {"src": job.get("src", ""), "n": len(paths)}
            ok += 1
        else:
            log[code] = {"src": job.get("src", ""), "n": 0}
            bad += 1
        del q[code]
    json.dump(media, open("public/data/media.json", "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(full, open("public/data/media-full.json", "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(q, open(Q, "w"), ensure_ascii=False, indent=1)
    json.dump(log, open(LOG, "w"), ensure_ascii=False, indent=1)
    print(f"photos added for {ok} products, failed {bad}")


if __name__ == "__main__":
    main()
