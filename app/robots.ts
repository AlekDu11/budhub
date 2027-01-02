import type { MetadataRoute } from "next";

/** Search engines and AI assistants (ChatGPT, Gemini, Claude, Perplexity…) may read the whole shop; only private pages are closed. */
export default function robots(): MetadataRoute.Robots {
  const disallow = ["/admin", "/cabinet", "/cart", "/ru/cart", "/ru/cabinet", "/api/"];
  const ai = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "Google-Extended", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Applebot-Extended", "Bingbot", "meta-externalagent"];
  return {
    rules: [{ userAgent: "*", allow: "/", disallow }, ...ai.map((userAgent) => ({ userAgent, allow: "/", disallow }))],
    sitemap: "https://www.diyatorg.com/sitemap.xml",
    host: "https://www.diyatorg.com",
  };
}
