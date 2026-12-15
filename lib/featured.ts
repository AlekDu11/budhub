/**
 * Products the partners asked to show first: at the top of their subcategory, on the home page,
 * and as the photo of the subcategory tile. Codes from optbudtorg.
 */
export const FEATURED: number[] = [
  161952, // Квадроцикл HS400ATV-8 (Tactic 400), червоний — прохання партнерів 15.12
];
/** Subcategory tile photo taken from a featured product: section → subcategory → code. */
export const FEATURED_COVER: Record<string, Record<string, number>> = {
  transport: { "Квадроцикли": 161952 },
};
export const featuredRank = (c: number) => { const i = FEATURED.indexOf(c); return i < 0 ? 1e9 : i; };
