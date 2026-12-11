import { cookies } from "next/headers";
import { db, hasDb } from "@/lib/server/db";
import { startSession } from "@/lib/server/session";
import { GOOGLE_REDIRECT as REDIRECT } from "@/lib/server/google";

export const dynamic = "force-dynamic";
const SITE = "https://www.diyatorg.com";
const fail = () => Response.redirect(`${SITE}/register?login=1&err=google`);

/**
 * Google returns here with a code: we exchange it for the person's Google id, email and name,
 * then log into their account (found by Google id, or by an email that Google confirmed earlier) or create one.
 * Accounts registered with an unconfirmed email and a password are never joined to a Google login.
 */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const jar = await cookies();
  const [state, next] = (jar.get("g_state")?.value ?? "").split("|");
  jar.delete("g_state");
  const code = u.searchParams.get("code");
  if (!hasDb || !code || !state || state !== u.searchParams.get("state")) return fail();

  const tok = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: process.env.GOOGLE_CLIENT_ID ?? "", client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "", redirect_uri: REDIRECT, grant_type: "authorization_code" }),
  }).then((r) => r.json()).catch(() => null);
  if (!tok?.access_token) return fail();
  const me = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { authorization: `Bearer ${tok.access_token}` } }).then((r) => r.json()).catch(() => null);
  if (!me?.sub) return fail();
  const email = me.email_verified ? String(me.email ?? "").toLowerCase().slice(0, 120) : "";
  const name = String(me.name ?? "").slice(0, 80);

  const q = await db();
  let row = ((await q`select id from customers where google_sub = ${me.sub}`) as { id: number }[])[0];
  let fresh = false;
  if (!row && email) {
    row = ((await q`update customers set google_sub = ${me.sub} where id = (select id from customers where email_verified and lower(email) = ${email} order by id limit 1) returning id`) as { id: number }[])[0];
  }
  if (!row) {
    row = ((await q`insert into customers (name, email, email_verified, google_sub) values (${name}, ${email}, ${!!email}, ${me.sub}) returning id`) as { id: number }[])[0];
    fresh = true;
  }
  await startSession(row.id);
  return Response.redirect(`${SITE}${next || (fresh ? "/cabinet?welcome=1" : "/cabinet")}`);
}
