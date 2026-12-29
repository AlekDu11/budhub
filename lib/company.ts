/**
 * Company details used across the site: header, footer, contacts, delivery, offer, privacy policy.
 * Fill in what the partners send — every page picks it up. Empty fields show a neutral fallback, never a fake number.
 */
export const COMPANY = {
  brand: "DIYA TORG",
  site: "www.diyatorg.com",
  legalName: "ТОВ «3Д БудТорг»", // з виписки ЄДР
  edrpou: "45589566",
  vat: "платник ПДВ, ІПН 455895626539", // витяг з реєстру платників ПДВ від 27.09.2024
  legalAddress: "02192, м. Київ, вул. Миропільська, 8, літ. 2Г",
  warehouse: "", // власного складу немає; адресу самовивозу додати, лише коли партнери підтвердять
  mapUrl: "",
  phone: "+380677898800",
  email: "3dbudddd@gmail.com",
  hours: "Пн–Пт 9:00–18:00, Сб 9:00–15:00",
  telegram: "", // посилання t.me/...
  viber: "", // посилання viber://chat?number=...
  instagram: "https://www.instagram.com/diyatorg/",
  facebook: "https://www.facebook.com/profile.php?id=61598205260283",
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
