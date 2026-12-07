import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Item } from "@/components/RealCatalog";

const dir = path.join(process.cwd(), "public", "data");
const cache = new Map<string, Promise<unknown>>();
const load = <T,>(f: string): Promise<T> => {
  if (!cache.has(f)) cache.set(f, readFile(path.join(dir, f), "utf8").then(JSON.parse).catch(() => null));
  return cache.get(f) as Promise<T>;
};
export const catItems = (d: string) => load<Item[]>(`${d}.json`);
export const media = () => load<Record<string, { i: string[]; ch?: [string, string][] }> & { _base?: string }>("media-full.json");
export const descs = () => load<Record<string, string>>("desc.json");
