import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Item } from "@/components/RealCatalog";
import { readCatalogText } from "./server/catalogStore";

const dir = path.join(process.cwd(), "public", "data");
const cache = new Map<string, Promise<unknown>>();
const load = <T,>(f: string): Promise<T> => {
  if (!cache.has(f)) cache.set(f, readFile(path.join(dir, f), "utf8").then(JSON.parse).catch(() => null));
  return cache.get(f) as Promise<T>;
};
/** Live catalog (Vercel Blob, refreshed by the daily import), cached here for 5 minutes. */
const live = new Map<string, { at: number; p: Promise<unknown> }>();
const loadLive = <T,>(name: string): Promise<T> => {
  const c = live.get(name);
  if (c && Date.now() - c.at < 5 * 60 * 1000) return c.p as Promise<T>;
  const p = readCatalogText(name).then((t) => (t ? JSON.parse(t) : null)).catch(() => null);
  live.set(name, { at: Date.now(), p });
  return p as Promise<T>;
};
export const catItems = (d: string) => loadLive<Item[]>(d);
/** Live catalog, or the copy shipped with the build when the store can't be read (pages prerendered at build time). */
export const catItemsOrLocal = async (d: string) => (await catItems(d).catch(() => null)) ?? (await load<Item[]>(`${d}.json`));
export const liveMeta = () => loadLive<{ updated?: string; counts?: Record<string, number> }>("meta");
export const media = () => load<Record<string, { i: string[]; ch?: [string, string][] }> & { _base?: string }>("media-full.json");
export const descs = () => load<Record<string, string>>("desc.json");
/** For products the supplier gave no description: its short text and characteristics, the only facts the rewrite may use. */
export const specDescs = () => load<Record<string, string>>("desc-spec.json");
