"""Sends every URL from the live sitemap to IndexNow (Bing, Yandex, Seznam, Naver…) in batches of 10 000."""
import glob, json, os, re, urllib.request

HOST = "www.diyatorg.com"
key = next(os.path.basename(p)[:-4] for p in glob.glob("public/*.txt") if re.fullmatch(r"[0-9a-f]{32}\.txt", os.path.basename(p)))
xml = urllib.request.urlopen(f"https://{HOST}/sitemap.xml", timeout=60).read().decode()
urls = [u.replace("&amp;", "&") for u in re.findall(r"<loc>([^<]+)</loc>", xml)]
print(len(urls), "urls")
for i in range(0, len(urls), 10000):
    body = json.dumps({"host": HOST, "key": key, "keyLocation": f"https://{HOST}/{key}.txt", "urlList": urls[i:i + 10000]}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"content-type": "application/json; charset=utf-8"})
    try:
        r = urllib.request.urlopen(req, timeout=60); print("batch", i, r.status)
    except urllib.error.HTTPError as e:
        print("batch", i, e.code, e.read()[:200])
