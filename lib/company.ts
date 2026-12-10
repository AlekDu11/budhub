/**
 * Company details used across the site: header, footer, contacts, delivery, offer, privacy policy.
 * Fill in what the partners send — every page picks it up. Empty fields show a neutral fallback, never a fake number.
 */
export const COMPANY = {
  brand: "DIYA shop",
  site: "www.diyatorg.com",
  legalName: "", // напр. «ФОП Іваненко Іван Іванович» або «ТОВ «ДІЯ ТОРГ»»
  edrpou: "", // ЄДРПОУ або РНОКПП (ІПН) для ФОП
  vat: "", // «платник ПДВ» / «неплатник ПДВ»
  legalAddress: "", // юридична адреса
  warehouse: "", // адреса складу / самовивозу
  phone: "", // у форматі +380671234567
  email: "",
  hours: "", // напр. «Пн–Пт 9:00–18:00, Сб 10:00–15:00»
  telegram: "", // посилання t.me/...
  viber: "", // посилання viber://chat?number=...
  freeDeliveryFrom: 0, // сума в грн, від якої доставка безкоштовна; 0 — не діє
  refundDays: 0, // за скільки днів повертаємо кошти після отримання товару
};

export const hasPhone = () => COMPANY.phone.replace(/\D/g, "").length >= 10;
/** +380671234567 → +38 (067) 123-45-67 */
export const phoneText = () => {
  const d = COMPANY.phone.replace(/\D/g, "").replace(/^38/, "");
  return d.length === 10 ? `+38 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 8)}-${d.slice(8)}` : COMPANY.phone;
};
export const phoneHref = () => `tel:+38${COMPANY.phone.replace(/\D/g, "").replace(/^38/, "")}`;
/** Legal pages are ready to be indexed only when the partners' details are filled in. */
export const legalReady = () => !!(COMPANY.legalName && COMPANY.edrpou && COMPANY.legalAddress && (hasPhone() || COMPANY.email));
/** The value, or a visible blank to fill in. */
export const or = (v: string | number, blank: string) => (v ? String(v) : `[${blank}]`);
