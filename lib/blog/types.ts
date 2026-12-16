export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  cover: string;
  cat: { label: string; href: string };
  body: string; // simple markdown: ## / ###, paragraphs, - and 1. lists, > note, | tables |, **bold**, [link](href)
};
