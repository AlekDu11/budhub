import { db, hasDb } from "@/lib/server/db";
import { startSession } from "@/lib/server/session";
import { hashPassword, checkPassword, parseLogin, blocked, failed, cleared } from "@/lib/server/password";

type Row = { id: number; pass_hash: string };
const no = (error: string, status = 400) => Response.json({ error }, { status });

/**
 * Login with a phone or email and a password (no SMS or email check, as agreed for now).
 * { mode: "register", name, login, password } creates the account; { mode: "login", login, password } signs in.
 * A phone or email that already belongs to another account (for example, a Telegram one) cannot be registered again,
 * so nobody can take over someone else's orders by typing their number.
 */
export async function POST(req: Request) {
  if (!hasDb) return no("nodb", 503);
  const b = await req.json().catch(() => ({}));
  const { email, phone } = parseLogin(String(b.login ?? ""));
  const password = String(b.password ?? "");
  if (!email && !phone) return no("login");
  if (password.length < 6 || password.length > 100) return no("password");
  const digits = phone.replace(/\D/g, "");
  const key = email || digits;
  const q = await db();

  if (b.mode === "register") {
    const name = String(b.name ?? "").trim().slice(0, 80);
    if (!name) return no("name");
    const taken = (await q`select 1 from customers where (${email} <> '' and lower(email) = ${email})
      or (${digits} <> '' and phone <> '' and right(regexp_replace(phone, '\\D', '', 'g'), 9) = right(${digits}, 9))`) as unknown[];
    if (taken.length) return no("taken", 409);
    const r = (await q`insert into customers (name, phone, email, pass_hash) values (${name}, ${phone}, ${email}, ${await hashPassword(password)}) returning id`) as { id: number }[];
    await startSession(r[0].id);
    return Response.json({ ok: true, id: r[0].id });
  }

  if (await blocked(key)) return no("blocked", 429);
  const rows = (await q`select id, pass_hash from customers where pass_hash <> '' and
    ((${email} <> '' and lower(email) = ${email}) or (${digits} <> '' and regexp_replace(phone, '\\D', '', 'g') = ${digits})) order by id limit 1`) as Row[];
  if (!rows[0] || !(await checkPassword(password, rows[0].pass_hash))) { await failed(key); return no("wrong", 401); }
  await cleared(key);
  await startSession(rows[0].id);
  return Response.json({ ok: true, id: rows[0].id });
}
