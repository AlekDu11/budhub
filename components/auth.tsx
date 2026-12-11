"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { track } from "./GoogleAnalytics";
import { haptic } from "./TelegramApp";

type User = { id?: number; name: string; phone: string; company?: string; email?: string; edrpou?: string; city?: string; np?: string; b2b?: boolean; discount?: number; tg_user?: string; role?: string } | null;
/** One cart line. `d` is the catalog section for supplier items (empty for demo items). */
export type CartLine = { c: string; d: string; name: string; price: number; reg: number; qty: number; img?: string };
type Ctx = {
  user: User; signIn: (u: NonNullable<User>) => void; signOut: () => void;
  cart: number; lines: CartLine[];
  addToCart: (line?: Omit<CartLine, "qty"> & { qty?: number }) => void;
  setQty: (c: string, qty: number) => void; removeLine: (c: string) => void; clearCart: () => void;
  favs: string[]; toggleFav: (c: string) => void; cmp: string[]; toggleCmp: (c: string) => void;
};

const AuthCtx = createContext<Ctx>({ user: null, signIn: () => {}, signOut: () => {}, cart: 0, lines: [], addToCart: () => {}, setQty: () => {}, removeLine: () => {}, clearCart: () => {}, favs: [], toggleFav: () => {}, cmp: [], toggleCmp: () => {} });
const KEY = "budhub_demo_user";
const CART = "budhub_cart";
const FAV = "budhub_favs";
const CMP = "budhub_cmp";
const load = <T,>(k: string, d: T): T => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : d; } catch { return d; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [favs, setFavs] = useState<string[]>([]);
  const [cmp, setCmp] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // the real account lives on the server (login via Telegram); the old demo profile in the browser is dropped
    try { localStorage.removeItem(KEY); } catch {}
    const me = () => fetch("/api/me", { credentials: "include" }).then((r) => r.json()).then((j) => setUser(j.user ?? null)).catch(() => {});
    me();
    // the Telegram Mini App logs in a moment after the page opens
    window.addEventListener("budhub:auth", me);
    setLines(load(CART, []));
    setFavs(load(FAV, []));
    setCmp(load(CMP, []));
    setReady(true);
  }, []);
  useEffect(() => { if (ready) save(CART, lines); }, [lines, ready]);
  useEffect(() => { if (ready) save(FAV, favs); }, [favs, ready]);
  useEffect(() => { if (ready) save(CMP, cmp); }, [cmp, ready]);

  const signIn = (u: NonNullable<User>) => setUser(u);
  const signOut = () => { setUser(null); fetch("/api/logout", { method: "POST" }).catch(() => {}); };
  const addToCart: Ctx["addToCart"] = (line) => {
    const l = line ?? { c: `demo-${Date.now()}`, d: "", name: "Товар", price: 0, reg: 0 };
    haptic();
    track("add_to_cart", { value: l.price * (l.qty ?? 1), items: [{ item_id: l.c.split(":")[1] ?? l.c, item_name: l.name, price: l.price, quantity: l.qty ?? 1 }] });
    setLines((xs) => {
      const i = xs.findIndex((x) => x.c === l.c);
      if (i >= 0) return xs.map((x, k) => (k === i ? { ...x, qty: x.qty + (l.qty ?? 1) } : x));
      return [...xs, { ...l, qty: l.qty ?? 1 }];
    });
  };
  const setQty = (c: string, qty: number) => setLines((xs) => xs.map((x) => (x.c === c ? { ...x, qty: Math.max(1, qty) } : x)));
  const removeLine = (c: string) => setLines((xs) => xs.filter((x) => x.c !== c));
  const toggle = (set: React.Dispatch<React.SetStateAction<string[]>>) => (c: string) => set((xs) => (xs.includes(c) ? xs.filter((x) => x !== c) : [...xs, c]));
  const cart = lines.reduce((s, x) => s + x.qty, 0);
  return (
    <AuthCtx.Provider value={{ user, signIn, signOut, cart, lines, addToCart, setQty, removeLine, clearCart: () => setLines([]), favs, toggleFav: toggle(setFavs), cmp, toggleCmp: toggle(setCmp) }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
