import { redirect } from "next/navigation";

/** Comparison was removed from the store; old links go to the catalog. */
export default function Page() {
  redirect("/catalog");
}
