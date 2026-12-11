// Daily price update trigger. Vercel Cron calls this every morning (see vercel.json) and it starts
// the "prices from optbudtorg" GitHub workflow, because GitHub's own schedule fires unreliably.
// Safe to call by anyone: it does nothing if a price run already started in the last 6 hours.
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const REPO = "AlekDu11/budhub";
const WORKFLOW = "prices.yml";
const GAP_MS = 6 * 3600 * 1000;

export async function GET(req: Request) {
  try {
    // ?test=1 — temporary check of the Vercel schedule: allows a run 30 min after the previous one
    return await run(new URL(req.url).searchParams.get("test") === "1" ? 30 * 60 * 1000 : GAP_MS);
  } catch (e) {
    return NextResponse.json({ ok: false, error: String((e as Error)?.message || e).slice(0, 200) }, { status: 500 });
  }
}

async function run(gap: number) {
  const token = process.env.GH_DISPATCH_TOKEN?.trim();
  if (!token) return NextResponse.json({ ok: false, error: "no-token" }, { status: 503 });
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "diyatorg-cron",
  };
  const base = `https://api.github.com/repos/${REPO}/actions/workflows/${WORKFLOW}`;

  const list = await fetch(`${base}/runs?per_page=1`, { headers, cache: "no-store" });
  if (!list.ok) return NextResponse.json({ ok: false, error: `runs ${list.status}` }, { status: 502 });
  const last = ((await list.json()) as { workflow_runs?: { created_at: string }[] }).workflow_runs?.[0];
  if (last && Date.now() - Date.parse(last.created_at) < gap) {
    return NextResponse.json({ ok: true, skipped: true, last: last.created_at });
  }

  const run = await fetch(`${base}/dispatches`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ ref: "main" }),
  });
  if (!run.ok) return NextResponse.json({ ok: false, error: `dispatch ${run.status}` }, { status: 502 });
  return NextResponse.json({ ok: true, started: true });
}
