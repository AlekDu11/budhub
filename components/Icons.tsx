import type { Direction } from "@/lib/data";

const paths: Record<Direction | "gen" | "garden" | "water" | "transport" | "promo" | "new" | "service", string> = {
  // I-beam
  metal: "M5 4h14M5 20h14M12 4v16M8 4v2M16 4v2M8 20v-2M16 20v-2",
  // facade with insulation boards
  facade: "M4 20V8l8-4 8 4v12M4 20h16M8 20v-5h3v5M14 11h3v3h-3zM7 11h3",
  // stacked bricks
  build: "M3 20h18M3 15h18M3 10h18M8 10v5M16 10v5M12 15v5M12 5v5M3 5h18v15",
  // tractor
  agro: "M7 17a3 3 0 1 0 0 .01M18 17a2 2 0 1 0 0 .01M4 14V8h6l2 5h6l2 2M10 8V5h3",
  // motorcycle
  moto: "M6 17a3 3 0 1 0 0 .01M18 17a3 3 0 1 0 0 .01M6 17l4-6h5l3 6M13 11l-1-3h3M15 8h3",
  // bicycle
  velo: "M6 17a3.5 3.5 0 1 0 0 .01M18 17a3.5 3.5 0 1 0 0 .01M6 17l4-7h6l2 7M10 10l2 7h-6M14 7h3",
  // generator
  gen: "M3 8h18v10H3zM6 18v2M18 18v2M7 11h4M7 14h2M14 11l-1.5 3h3L14 17",
  // lawn mower
  garden: "M3 17a2 2 0 1 0 0 .01M14 17a2 2 0 1 0 0 .01M3 13h13l-2-4H6zM16 13l4-8",
  // water drop and pump
  water: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11zM9.5 15a2.5 2.5 0 0 0 2.5 2.5",
  transport: "M6 17a3 3 0 1 0 0 .01M18 17a3 3 0 1 0 0 .01M6 17l4-6h5l3 6M13 11l-1-3h3M15 8h3",
  promo: "M4 12V4h8l8 8-8 8zM8 8h.01",
  new: "M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z",
  service: "M14.5 6.5a4 4 0 0 0-5 5L4 17v3h3l5.5-5.5a4 4 0 0 0 5-5L15 12l-3-3z",
};

export function DirIcon({ id, className = "h-6 w-6" }: { id: keyof typeof paths; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[id]} />
    </svg>
  );
}

export const I = {
  cart: "M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6.2M9 20h.01M17 20h.01",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  search: "M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM16 16l4 4",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "M6 6l12 12M18 6 6 18",
  chev: "M9 6l6 6-6 6",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  rows: "M4 6h16M4 12h16M4 18h16",
  tg: "M21 4 3 11l6 2 2 6 3-4 5 4z",
  truck: "M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01",
  shield: "M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z",
  wallet: "M3 7h18v12H3zM3 7l3-3h12M16 13h.01",
};

export function Ico({ d, className = "h-5 w-5", sw = 1.7 }: { d: string; className?: string; sw?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
