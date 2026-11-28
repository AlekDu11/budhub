"use client";
import { usePathname } from "next/navigation";
import { CallbackModal, FloatingChat, PromoToast } from "./Widgets";

export function SiteChrome() {
  const path = usePathname();
  const admin = path.startsWith("/admin");
  return (
    <>
      <CallbackModal />
      {!admin && path !== "/register" && <FloatingChat />}
      {!admin && path !== "/register" && <PromoToast />}
    </>
  );
}
