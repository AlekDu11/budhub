import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/cabinet", "/cart"] }, sitemap: "https://www.diyatorg.com/sitemap.xml" };
}
