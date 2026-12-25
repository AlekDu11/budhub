/** @type {import('next').NextConfig} */
export default {
  // document generators load their own files (fonts) at run time, so they stay outside the bundle
  serverExternalPackages: ["pdfmake", "exceljs"],
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
  outputFileTracingIncludes: { "/p/[d]/[slug]": ["./public/data/*.json"], "/sitemap.xml": ["./public/data/*.json"], "/api/catalog/[file]": ["./public/data/{agro,gen,garden,water,climate,appliances,home,household,tools,transport,plumbing,auto,bmat,sport,dishes,hand,search,promo,new,hits,meta}.json"], "/api/cron/prices": ["./public/data/media.json", "./public/data/{agro,gen,garden,water,climate,appliances,home,household,tools,transport,plumbing,auto,bmat,sport,dishes,hand,search,promo,new,hits,meta}.json"], "/merchant.xml": ["./public/data/*.json"], "/chatgpt-feed.jsonl": ["./public/data/*.json"], "/api/admin/orders/[id]/doc": ["./lib/fonts/*.ttf", "./node_modules/pdfmake/**/*", "./node_modules/@foliojs-fork/**/*"], "/api/cron/rewrite": ["./public/data/{agro,gen,garden,water,climate,appliances,home,household,tools,transport,plumbing,auto,bmat,sport,dishes,hand,promo,new,hits,desc,desc-spec}.json"] },
  // the live catalog (prices, stock) is served from Vercel Blob through /api/catalog, so it updates without a rebuild
  // template pages that had sample products and placeholder text (metal, facades, building materials) are not part of the shop:
  // they lead to the real catalog so nothing unverified is shown to buyers or to Google
  async redirects() {
    const transport = (sub) => `/catalog?d=transport&sub=${encodeURIComponent(sub)}`;
    return [
      { source: "/metal", destination: "/catalog", permanent: true },
      { source: "/facade", destination: "/catalog", permanent: true },
      { source: "/build", destination: "/catalog?d=bmat", permanent: true },
      { source: "/agro", destination: "/catalog?d=agro", permanent: true },
      { source: "/moto", destination: transport("Мотоцикли"), permanent: true },
      { source: "/velo", destination: transport("Велосипеди"), permanent: true },
      { source: "/product/:slug*", destination: "/catalog", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [{ source: "/data/:file(agro|gen|garden|water|climate|appliances|home|household|tools|transport|plumbing|auto|bmat|sport|dishes|hand|search|promo|new|hits|meta).json", destination: "/api/catalog/:file" }],
    };
  },
  // the public catalog files can be read by our price-sync page on the supplier's site
  async headers() {
    return [
      { source: "/data/:file*", headers: [{ key: "Access-Control-Allow-Origin", value: "https://optbudtorg.org" }, { key: "Cache-Control", value: "public, max-age=300, s-maxage=1800, stale-while-revalidate=86400" }] },
      // product photos and category images rarely change: keep them in browser cache for 30 days
      { source: "/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=604800" }] },
    ];
  },
};
