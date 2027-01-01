"use client";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { inLang, isRuPath } from "@/lib/lang";

/** next/link that keeps the visitor in their language: on /ru pages internal links lead to /ru addresses. */
export default function Link(props: ComponentProps<typeof NextLink>) {
  const ru = isRuPath(usePathname());
  const href = typeof props.href === "string" && ru ? inLang(props.href, "ru") : props.href;
  return <NextLink {...props} href={href} />;
}
