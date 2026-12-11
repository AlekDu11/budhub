import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";
import { GOOGLE_REDIRECT as REDIRECT } from "@/lib/server/google";

/** «Увійти через Google»: sends the visitor to Google's sign-in page. ?next= is where to return afterwards. */
export async function GET(req: Request) {
  const id = process.env.GOOGLE_CLIENT_ID;
  if (!id) return Response.redirect(new URL("/register?login=1", req.url));
  const raw = new URL(req.url).searchParams.get("next") ?? "";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw.slice(0, 300) : "";
  const state = randomBytes(16).toString("base64url");
  (await cookies()).set("g_state", `${state}|${next}`, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 600 });
  const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  u.search = new URLSearchParams({ client_id: id, redirect_uri: REDIRECT, response_type: "code", scope: "openid email profile", state, prompt: "select_account" }).toString();
  return Response.redirect(u.toString());
}
