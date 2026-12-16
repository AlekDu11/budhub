/** @type {import('next').NextConfig} */
export default {
  // document generators load their own files (fonts) at run time, so they stay outside the bundle
  serverExternalPackages: ["pdfmake", "exceljs"],
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
  outputFileTracingIncludes: { "/p/[d]/[slug]": ["./public/data/*.json"], "/sitemap.xml": ["./public/data/*.json"], "/api/catalog/[file]": ["./public/data/{agro,gen,garden,water,climate,appliances,home,household,tools,transport,plumbing,auto,bmat,sport,dishes,hand,search,promo,new,hits,meta}.json"], "/api/cron/prices": ["./public/data/media.json", "./public/data/{agro,gen,garden,water,climate,appliances,home,household,tools,transport,plumbing,auto,bmat,sport,dishes,hand,search,promo,new,hits,meta}.json"], "/merchant.xml": ["./public/data/*.json"], "/api/admin/orders/[id]/doc": ["./lib/fonts/*.ttf", "./node_modules/pdfmake/**/*", "./node_modules/@foliojs-fork/**/*"], "/api/cron/rewrite": ["./public/data/{agro,gen,garden,water,climate,appliances,home,household,tools,transport,plumbing,auto,bmat,sport,dishes,hand,promo,new,hits,desc}.json"] },
  // the live catalog (prices, stock) is served from Vercel Blob through /api/catalog, so it updates without a rebuild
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
