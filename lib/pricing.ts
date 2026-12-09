/**
 * Prices on the site equal the optbudtorg price (no margin, partners decided 09.12).
 * Volume and wholesale discounts are not automatic: a manager quotes them personally.
 */
export const OPT_QTY = 10;
export const OPT_SUM = 20000;

export function unitPrice(p: number, _r?: number, _qty?: number, _user?: boolean) {
  return p;
}

export const isWholesale = (qty: number, sum: number) => qty >= OPT_QTY || sum >= OPT_SUM;
