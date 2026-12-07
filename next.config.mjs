/** @type {import('next').NextConfig} */
export default {
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
  outputFileTracingIncludes: { "/p/[d]/[slug]": ["./public/data/*.json"], "/sitemap.xml": ["./public/data/*.json"] },
};
