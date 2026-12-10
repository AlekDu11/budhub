import { neon } from "@neondatabase/serverless";

/** Postgres (Neon via Vercel Storage). Tables are created on first use, so no separate migration step is needed. */
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
export const hasDb = !!url;
const sql = url ? neon(url) : null;
let ready: Promise<void> | null = null;

async function init(q: NonNullable<typeof sql>) {
  await q`create table if not exists customers (
    id serial primary key, tg_id bigint unique, tg_user text, name text not null default '', phone text not null default '',
    email text not null default '', company text not null default '', edrpou text not null default '',
    city text not null default '', np text not null default '', b2b boolean not null default false,
    discount int not null default 0, created_at timestamptz not null default now())`;
  await q`create table if not exists orders (
    id serial primary key, customer_id int references customers(id), name text not null, phone text not null,
    delivery text not null default '', city text not null default '', pay text not null default '', note text not null default '',
    lines jsonb not null, total int not null, status text not null default 'new', ttn text not null default '',
    created_at timestamptz not null default now())`;
  await q`alter sequence orders_id_seq restart with 10001`.catch(() => {});
  await q`create table if not exists leads (
    id serial primary key, customer_id int references customers(id), name text not null default '', phone text not null,
    topic text not null default '', created_at timestamptz not null default now())`;
  await q`create table if not exists settings (key text primary key, value text not null)`;
  await q`create table if not exists reviews (
    id serial primary key, code int not null, section text not null, order_id int not null references orders(id), customer_id int references customers(id),
    name text not null, rating int not null check (rating between 1 and 5), text text not null default '', hidden boolean not null default false,
    created_at timestamptz not null default now(), unique (order_id, code))`;
  await q`create index if not exists reviews_code on reviews (code)`;
  // any registered customer may review (once per product); buyers get a «Купив у нас» mark
  await q`alter table reviews alter column order_id drop not null`;
  await q`alter table reviews add column if not exists verified boolean not null default false`;
  await q`create unique index if not exists reviews_customer_code on reviews (customer_id, code)`;
  await q`create table if not exists login_tokens (token text primary key, customer_id int references customers(id), created_at timestamptz not null default now())`;
}

/** The SQL client, with tables ensured. Throws when no database is connected. */
export async function db() {
  if (!sql) throw new Error("no-db");
  ready ??= init(sql).catch((e) => { ready = null; throw e; });
  await ready;
  return sql;
}

export async function setting(key: string) {
  const q = await db();
  const r = (await q`select value from settings where key = ${key}`) as { value: string }[];
  return r[0]?.value ?? "";
}
export async function setSetting(key: string, value: string) {
  const q = await db();
  await q`insert into settings (key, value) values (${key}, ${value}) on conflict (key) do update set value = excluded.value`;
}
