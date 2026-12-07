/**
 * "Купуй більше — плати менше". Prices never go below the registered price `r`,
 * which the importer already keeps above the supplier price with a margin.
 * Below that, only a manager quotes a personal wholesale price.
 */
export const TIER_QTY = 3;
export const OPT_QTY = 10;
export const OPT_SUM = 20000;

/** Guest price for a given quantity: from TIER_QTY pieces the guest gets half of the registered discount. */
export const tierPrice = (p: number, r: number) => (r > 0 && r < p ? Math.round(p - (p - r) / 2) : p);

export function unitPrice(p: number, r: number, qty: number, user: boolean) {
  if (user && r > 0) return r;
  if (qty >= TIER_QTY) return tierPrice(p, r);
  return p;
}

export const isWholesale = (qty: number, sum: number) => qty >= OPT_QTY || sum >= OPT_SUM;
