import { guard, denied } from "@/lib/server/staff";
import { indexNow } from "@/lib/server/indexnow";
import sitemap from "@/app/sitemap";

/** Owner only: send every page of the sitemap to IndexNow once (Bing then crawls the whole site). */
export async function GET() {
  if (!(await guard(true))) return denied();
  const urls = (await sitemap()).map((x) => x.url.replace(/&amp;/g, "&"));
  return Response.json({ total: urls.length, ...(await indexNow(urls)) });
}
