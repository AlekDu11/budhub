const SITE = "https://www.diyatorg.com";

/** IndexNow key: public by design, the same text is served at /<key>.txt to prove we own the site. */
export const INDEXNOW_KEY = "80ff79c28610241860c074d3027b6bf6";

/**
 * Tells Bing (and other IndexNow engines: Yandex, Seznam, Naver) which pages are new or changed,
 * so they are crawled within hours instead of weeks. Up to 10 000 URLs per request.
 */
export async function indexNow(paths: string[]) {
  const urls = [...new Set(paths)].map((p) => (p.startsWith("http") ? p : SITE + p));
  let sent = 0;
  for (let i = 0; i < urls.length; i += 10000) {
    const urlList = urls.slice(i, i + 10000);
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(SITE).host, key: INDEXNOW_KEY, keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`, urlList }),
      signal: AbortSignal.timeout(20000),
    }).catch(() => null);
    if (r && r.status < 300) sent += urlList.length;
    else return { sent, status: r?.status ?? 0 };
  }
  return { sent, status: 200 };
}
