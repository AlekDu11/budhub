import { redirect } from "next/navigation";

/** The CRM opens on the orders, like the team's optbudtorg admin. */
export default function AdminHome() {
  redirect("/admin/orders");
}
