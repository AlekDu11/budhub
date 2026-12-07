"use client";
import { usePathname } from "next/navigation";
import { CallbackModal, PromoToast } from "./Widgets";
import { Assistant } from "./Assistant";

export function SiteChrome() {
  const path = usePathname();
  const admin = path.startsWith("/admin");
  return (
    <>
      <CallbackModal />
      {!admin && path !== "/register" && <Assistant />}
      {!admin && path !== "/register" && <PromoToast />}
    </>
  );
}
