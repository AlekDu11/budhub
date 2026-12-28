import { media } from "@/lib/serverData";

/** Photos and characteristics of the products being compared: ?k=tools:154715,tools:154716 (up to 4). */
export async function GET(req: Request) {
  const ks = (new URL(req.url).searchParams.get("k") ?? "").split(",").filter((k) => /^[a-z]+:\d{1,8}$/.test(k)).slice(0, 4);
  const md = (await media()) ?? {};
  const out: Record<string, { i: string[]; ch: [string, string][] }> = {};
  for (const k of ks) {
    const m = md[k.split(":")[1]] as { i: string[]; ch?: [string, string][] } | undefined;
    if (m) out[k] = { i: m.i.slice(0, 1).map((u) => (u.startsWith("http") || u.startsWith("/") ? u : (md._base ?? "") + u)), ch: m.ch ?? [] };
  }
  return Response.json(out, { headers: { "cache-control": "public, max-age=600" } });
}
