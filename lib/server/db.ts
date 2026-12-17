import { neon } from "@neondatabase/serverless";

/** Postgres (Neon via Vercel Storage). Tables are created on first use, so no separate migration step is needed. */
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
export const hasDb = !!url;
// LOCAL_PG=1 runs against a plain local Postgres for testing on a developer machine (never set on Vercel)
const sql = !url ? null : process.env.LOCAL_PG === "1" ? localSql(url) : neon(url);

function localSql(u: string) {
  let pool: { query: (t: string, v: unknown[]) => Promise<{ rows: unknown[] }> } | null = null;
  return (async (strings: TemplateStringsArray, ...vals: unknown[]) => {
    const pg = (await import(/* webpackIgnore: true */ "pg" as string)) as { default: { Pool: new (o: object) => NonNullable<typeof pool> } };
    pool ??= new pg.default.Pool({ connectionString: u });
    const text = strings.reduce((a, s, i) => a + (i ? `$${i}` : "") + s, "");
    return (await pool.query(text, vals)).rows;
  }) as unknown as ReturnType<typeof neon>;
}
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
  // order numbers start at 10001 and never go back (a plain «restart» here would reuse numbers after the first order)
  await q`select setval('orders_id_seq', greatest(10000, (select coalesce(max(id), 0) from orders)))`;
  await q`create table if not exists leads (
    id serial primary key, customer_id int references customers(id), name text not null default '', phone text not null,
    topic text not null default '', created_at timestamptz not null default now())`;
  await q`create table if not exists settings (key text primary key, value text not null)`;
  // a phone typed in the cart but no order sent: managers hear about it after 30 minutes
  await q`create table if not exists cart_drafts (phone text primary key, name text not null default '', summary text not null default '', total int not null default 0, created_at timestamptz not null default now(), notified boolean not null default false, ordered boolean not null default false)`;
  await q`create table if not exists reviews (
    id serial primary key, code int not null, section text not null, order_id int not null references orders(id), customer_id int references customers(id),
    name text not null, rating int not null check (rating between 1 and 5), text text not null default '', hidden boolean not null default false,
    created_at timestamptz not null default now(), unique (order_id, code))`;
  await q`create index if not exists reviews_code on reviews (code)`;
  // any registered customer may review (once per product); buyers get a «Купив у нас» mark
  await q`alter table reviews alter column order_id drop not null`;
  await q`alter table reviews add column if not exists verified boolean not null default false`;
  await q`create unique index if not exists reviews_customer_code on reviews (customer_id, code)`;
  // CRM: staff roles, invitations, order history, lead handling
  await q`alter table customers add column if not exists role text not null default ''`;
  await q`alter table orders add column if not exists msg_id bigint`;
  await q`alter table orders add column if not exists manager_note text not null default ''`;
  // statuses as in the team's optbudtorg admin: «рахунок виставлено» is «підтверджено», «оплачено» is «в роботі»
  await q`update orders set status = 'confirmed' where status = 'invoiced'`;
  await q`update orders set status = 'work' where status = 'paid'`;
  await q`alter table orders add column if not exists buyer jsonb not null default '{}'::jsonb`;
  await q`alter table orders add column if not exists inv_no int`;
  await q`alter table orders add column if not exists inv_at timestamptz`;
  await q`alter table orders add column if not exists wb_no int`;
  await q`alter table orders add column if not exists wb_at timestamptz`;
  // management accounting: goods received from suppliers, goods out on delivery notes, money in and out
  await q`create table if not exists receipts (id serial primary key, supplier text not null default '', doc_no text not null default '', doc_date date,
    total numeric(14,2) not null default 0, note text not null default '', created_by int, created_at timestamptz not null default now())`;
  await q`create table if not exists stock_moves (id serial primary key, kind text not null, receipt_id int references receipts(id) on delete cascade,
    order_id int, code int not null, name text not null default '', qty numeric(14,3) not null, cost numeric(14,2) not null default 0,
    price numeric(14,2) not null default 0, at timestamptz not null default now())`;
  await q`create index if not exists stock_moves_code on stock_moves (code)`;
  await q`create table if not exists cash (id serial primary key, dir text not null, amount numeric(14,2) not null, category text not null default '',
    note text not null default '', order_id int, receipt_id int, created_by int, at timestamptz not null default now())`;
  await q`alter table orders add column if not exists paid_at timestamptz`;
  await q`create table if not exists import_runs (id serial primary key, started_at timestamptz not null default now(), trigger text not null default 'auto',
    ok boolean not null default true, result text not null default '', items int, ms int)`;
  await q`alter table customers add column if not exists blocked boolean not null default false`;
  await q`alter table customers add column if not exists note text not null default ''`;
  await q`alter table customers add column if not exists address text not null default ''`;
  await q`alter table customers add column if not exists archived boolean not null default false`;
  await q`alter table orders add column if not exists updated_at timestamptz`;
  await q`alter table leads add column if not exists status text not null default 'new'`;
  await q`alter table leads add column if not exists note text not null default ''`;
  await q`alter table leads add column if not exists handled_by int`;
  // questions from Telegram: the chat to answer and the conversation so far
  await q`alter table leads add column if not exists tg_id bigint`;
  await q`alter table leads add column if not exists tg_user text`;
  // site funnel counters (quiz steps etc.): one row per day and event, no personal data
  await q`create table if not exists events (day date not null default current_date, name text not null, n int not null default 0, primary key (day, name))`;
  await q`alter table leads add column if not exists source text not null default 'site'`;
  await q`alter table leads add column if not exists thread jsonb not null default '[]'`;
  await q`create table if not exists staff_invites (code text primary key, role text not null, created_by int, created_at timestamptz not null default now(), used_by int, used_at timestamptz)`;
  await q`create table if not exists order_events (id serial primary key, order_id int not null, actor text not null default '', kind text not null, text text not null default '', created_at timestamptz not null default now())`;
  await q`create index if not exists order_events_order on order_events (order_id)`;
  // login with a password (phone or email, not verified) and with Google
  await q`alter table customers add column if not exists pass_hash text not null default ''`;
  await q`alter table customers add column if not exists google_sub text`;
  await q`alter table customers add column if not exists email_verified boolean not null default false`;
  await q`create unique index if not exists customers_google on customers (google_sub) where google_sub is not null`;
  await q`create table if not exists login_fails (key text primary key, n int not null default 0, until timestamptz)`;
  // team tasks, comments on them, job titles, and who did what in the order history
  await q`alter table customers add column if not exists title text not null default ''`;
  await q`alter table order_events add column if not exists actor_id int`;
  await q`create table if not exists tasks (id serial primary key, title text not null, body text not null default '', status text not null default 'new',
    assignee int, created_by int, due date, order_id int, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), done_at timestamptz)`;
  await q`create table if not exists task_comments (id serial primary key, task_id int not null, author int, text text not null, created_at timestamptz not null default now())`;
  await q`create index if not exists task_comments_task on task_comments (task_id)`;
  await seedTasks(q);
  await q`create table if not exists login_tokens (token text primary key, customer_id int references customers(id), created_at timestamptz not null default now())`;
}

/** The schema steps (55 queries) run only when init() changed since the last run:
 *  its compiled text is hashed and kept in settings, so a cold start costs one query instead of 55. */
async function ensure(q: NonNullable<typeof sql>) {
  const src = init.toString();
  let h = 0;
  for (let i = 0; i < src.length; i++) h = (Math.imul(h, 31) + src.charCodeAt(i)) | 0;
  const v = `${src.length}.${h >>> 0}`;
  try {
    const r = (await q`select value from settings where key = 'schema_v'`) as { value: string }[];
    if (r[0]?.value === v) return;
  } catch { /* first run: no settings table yet */ }
  await init(q);
  await q`insert into settings (key, value) values ('schema_v', ${v}) on conflict (key) do update set value = excluded.value`;
}

/** The SQL client, with tables ensured. Throws when no database is connected. */
export async function db() {
  if (!sql) throw new Error("no-db");
  ready ??= ensure(sql).catch((e) => { ready = null; throw e; });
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

/** The website work done so far, as finished tasks of the first owner (once, when the first owner exists). */
const DONE = [
  "Створено сайт diyatorg.com (Next.js, хостинг Vercel)",
  "Куплено і підключено домен diyatorg.com",
  "Логотип DIYA і фірмовий стиль сайту",
  "Каталог 16,5 тис. товарів з optbudtorg, «торг»-дублікати об'єднано",
  "Фото й описи товарів з budpostach — близько 13 тис. товарів з фото",
  "Щоденне автооновлення цін і залишків о 9:20",
  "Особистий кабінет покупця",
  "Вхід через Telegram, а також за телефоном чи email з паролем",
  "Кошик, оформлення замовлення і «Купити в 1 клік»",
  "Telegram-бот @diyatorg_bot: аватар, опис, меню, статуси замовлень покупцям",
  "Магазин усередині Telegram (Mini App)",
  "Відгуки покупців з рейтингом на картках товарів",
  "AI-помічник, що підбирає товари з каталогу",
  "База даних: клієнти, замовлення, заявки, відгуки",
  "SEO: Google Search Console, карта сайту на 17 тис. сторінок, індексація",
  "Bing і IndexNow — швидка індексація нових цін",
  "Видимість для ШІ-асистентів (ChatGPT, Gemini)",
  "Google Analytics і Vercel Analytics",
  "Фід для Google Merchant — 12,9 тис. товарів",
  "CRM: замовлення, заявки, клієнти, відгуки, команда, задачі",
];
const OPEN = [
  ["Отримати від партнерів контакти, реквізити, умови доставки й оплати", "Після цього публікуємо оферту й політику конфіденційності та запускаємо Google Merchant."],
  ["Створити Telegram-групу менеджерів і підключити бота (/connect)", "Щоб нові замовлення й заявки одразу приходили команді."],
  ["Налаштувати вхід через Google", "Створити доступ у Google Cloud і додати ключі у Vercel."],
] as const;

async function seedTasks(q: NonNullable<typeof sql>) {
  if (((await q`select 1 from settings where key = 'tasks_seeded'`) as unknown[]).length) return;
  const o = ((await q`select id from customers where role = 'owner' order by id limit 1`) as { id: number }[])[0];
  if (!o) return;
  for (const [i, t] of DONE.entries()) {
    await q`insert into tasks (title, status, assignee, created_by, created_at, updated_at, done_at)
      values (${t}, 'done', ${o.id}, ${o.id}, now() - make_interval(mins => ${DONE.length - i}), now(), now())`;
  }
  for (const [t, b] of OPEN) await q`insert into tasks (title, body, status, assignee, created_by) values (${t}, ${b}, 'new', ${o.id}, ${o.id})`;
  await q`insert into settings (key, value) values ('tasks_seeded', '1') on conflict (key) do nothing`;
}
