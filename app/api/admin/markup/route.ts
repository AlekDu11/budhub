import { setting, setSetting } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";
import { parseRules } from "@/lib/server/catalogImport";

export const dynamic = "force-dynamic";

/** Markup rules for site prices (CRM → Імпорт). Anyone in the team sees them; owners change them. */
export async function GET() {
  if (!(await guard())) return denied();
  return Response.json({ rules: parseRules(await setting("markup")) });
}

export async function PUT(req: Request) {
  if (!(await guard(true))) return denied();
  const b = await req.json().catch(() => ({}));
  const rules = parseRules(JSON.stringify(b.rules ?? []));
  // one rule per section or subcategory: the last one sent wins
  const uniq = [...new Map(rules.map((r) => [`${r.d}|${r.sub ?? ""}`, r])).values()];
  await setSetting("markup", JSON.stringify(uniq));
  return Response.json({ ok: true, rules: uniq });
}
