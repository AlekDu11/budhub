"use client";
import { usePathname } from "next/navigation";
import { CallbackModal, PromoToast } from "./Widgets";
import { Assistant } from "./Assistant";
import { QuickOrder } from "./QuickOrder";

export function SiteChrome() {
  const path = usePathname();
  const admin = path.startsWith("/admin");
  return (
    <>
      <CallbackModal />
      <QuickOrder />
      {!admin && path !== "/register" && <Assistant />}
      {!admin && path !== "/register" && <PromoToast />}
    </>
  );
}
