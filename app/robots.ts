import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/cabinet", "/cart"] }, sitemap: "https://budhub-three.vercel.app/sitemap.xml" };
}
