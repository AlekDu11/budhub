/** @type {import('next').NextConfig} */
export default {
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
  outputFileTracingIncludes: { "/p/[d]/[slug]": ["./public/data/*.json"], "/sitemap.xml": ["./public/data/*.json"] },
  // the public catalog files can be read by our price-sync page on the supplier's site
  async headers() {
    return [{ source: "/data/:file*", headers: [{ key: "Access-Control-Allow-Origin", value: "https://optbudtorg.org" }] }];
  },
};
