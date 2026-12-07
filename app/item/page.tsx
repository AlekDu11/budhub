"use client";
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

/** Old product URLs (/item?d=..&c=..) move to the readable /p/{section}/{code}-{name} pages. */
function Go() {
  const sp = useSearchParams();
  const router = useRouter();
  useEffect(() => { router.replace(`/p/${sp.get("d")}/${sp.get("c")}`); }, [sp, router]);
  return <main className="mx-auto max-w-[1280px] px-5 py-20 md:px-8"><div className="h-[520px] animate-pulse rounded-[28px] bg-rule-soft" /></main>;
}
export default function Page() {
  return <Suspense><Go /></Suspense>;
}
