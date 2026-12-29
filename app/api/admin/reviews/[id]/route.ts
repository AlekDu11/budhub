import { revalidatePath } from "next/cache";
import { db } from "@/lib/server/db";
import { guard, denied } from "@/lib/server/staff";
import { exportReviewCodes } from "@/lib/server/reviews";

type P = { params: Promise<{ id: string }> };

/** Hides a review from the product page (or shows it again). */
export async function PATCH(req: Request, { params }: P) {
  const s = await guard();
  if (!s) return denied();
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  if (typeof b.hidden !== "boolean") return Response.json({ error: "bad" }, { status: 400 });
  const q = await db();
  await q`update reviews set hidden = ${b.hidden} where id = ${id}`;
  await exportReviewCodes().catch(() => {});
  revalidatePath("/p/[d]/[slug]", "page");
  return Response.json({ ok: true });
}
