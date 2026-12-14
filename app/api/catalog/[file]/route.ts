import { readCatalogText, CATALOG_FILES } from "@/lib/server/catalogStore";

export const dynamic = "force-dynamic";

/** Catalog files for the browser (/data/<file>.json is rewritten here, see next.config.mjs): the live copy from Vercel Blob. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const name = (await params).file.replace(/\.json$/, "");
  if (!CATALOG_FILES.test(name)) return new Response("not found", { status: 404 });
  const text = await readCatalogText(name);
  if (!text) return new Response("not found", { status: 404 });
  return new Response(text, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=300, s-maxage=1800, stale-while-revalidate=86400",
      "access-control-allow-origin": "https://optbudtorg.org",
    },
  });
}
