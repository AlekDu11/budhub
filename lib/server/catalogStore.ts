import { readFile } from "node:fs/promises";
import path from "node:path";
import { put, get } from "@vercel/blob";

/**
 * Where the live catalog lives: Vercel Blob (written by the daily import, no site rebuild needed).
 * Until the first import has run, or without the Blob store, files come from the repository's public/data.
 */
export const CATALOG_FILES = /^(agro|gen|garden|water|climate|appliances|home|household|tools|transport|plumbing|auto|bmat|sport|dishes|hand|search|promo|new|hits|meta|own-desc-[a-z]+|ru-[a-z]+|review-codes)$/;
// the store is private: read and written only by our server (Vercel connects it with BLOB_STORE_ID / OIDC)
export const hasBlob = !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const PREFIX = "catalog/";

/** One catalog file as text (JSON). */
export async function readCatalogText(name: string): Promise<string | null> {
  if (hasBlob && CATALOG_FILES.test(name)) {
    try {
      const r = await get(`${PREFIX}${name}.json`, { access: "private", useCache: false });
      if (r?.stream) return await new Response(r.stream).text();
    } catch {}
  }
  return readFile(path.join(process.cwd(), "public", "data", `${name}.json`), "utf8").catch(() => null);
}

export async function writeCatalog(files: Record<string, unknown>) {
  // sections first, meta last: the site switches to the new catalog only when everything is written
  const names = Object.keys(files).sort((a, b) => (a === "meta" ? 1 : b === "meta" ? -1 : 0));
  for (const n of names) {
    await put(`${PREFIX}${n}.json`, JSON.stringify(files[n]), { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" });
  }
}

/** One more file in the same store (descriptions by section, the codes with reviews). */
export async function writeOne(name: string, value: unknown) {
  await put(`${PREFIX}${name}.json`, JSON.stringify(value), { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" });
}
