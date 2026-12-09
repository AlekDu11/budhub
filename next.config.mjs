/** @type {import('next').NextConfig} */
export default {
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
  outputFileTracingIncludes: { "/p/[d]/[slug]": ["./public/data/*.json"], "/sitemap.xml": ["./public/data/*.json"] },
  // the public catalog files can be read by our price-sync page on the supplier's site
  async headers() {
    return [
      { source: "/data/:file*", headers: [{ key: "Access-Control-Allow-Origin", value: "https://optbudtorg.org" }, { key: "Cache-Control", value: "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" }] },
      // product photos and category images rarely change: keep them in browser cache for 30 days
      { source: "/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=604800" }] },
    ];
  },
};
