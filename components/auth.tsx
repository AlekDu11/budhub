"use client";
import { createContext, useContext, useEffect, useState } from "react";

type User = { name: string; phone: string; company?: string } | null;
type Ctx = { user: User; signIn: (u: NonNullable<User>) => void; signOut: () => void; cart: number; addToCart: () => void };

const AuthCtx = createContext<Ctx>({ user: null, signIn: () => {}, signOut: () => {}, cart: 0, addToCart: () => {} });
const KEY = "budhub_demo_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [cart, setCart] = useState(0);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);
  const signIn = (u: NonNullable<User>) => {
    setUser(u);
    try { localStorage.setItem(KEY, JSON.stringify(u)); } catch {}
  };
  const signOut = () => {
    setUser(null);
    setCart(0);
    try { localStorage.removeItem(KEY); } catch {}
  };
  return <AuthCtx.Provider value={{ user, signIn, signOut, cart, addToCart: () => setCart((c) => c + 1) }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
