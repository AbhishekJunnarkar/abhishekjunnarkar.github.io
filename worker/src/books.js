// Cohort book pre-orders for the /books/ page: reserve now, pay later.
//
//   POST /books/reserve       Save or update one reservation (site origin only).
//   GET  /books/stats         Public progress: number of bookings, copies per title
//                             and a list of first name + last initial with books.
//                             Never emails, phone numbers or cities.
//   GET  /books/reservations  The full list as CSV for placing the bulk order.
//                             Needs "Authorization: Bearer <BOOKS_ADMIN_TOKEN>"
//                             (set with: npx wrangler secret put BOOKS_ADMIN_TOKEN).
//                             Switched off while that secret is unset.
//
// Unlike the page-view counter, this stores personal details (name, email,
// WhatsApp number, city), because they are needed to deliver the books. One row
// per email per campaign: booking again with the same email updates the row.
// Delete a finished campaign with:
//   npx wrangler d1 execute site-stats --remote --command "DELETE FROM book_reservations WHERE campaign = '<id>'"

import { readForm, guardStats, checkAdmin, csvFile, publicName } from "../../core/worker/index.js";

// Keep in step with _data/books.yml (campaign id and book ids).
const CAMPAIGN = "iitm-ectaio-b2";
const BOOK_IDS = ["playbook", "roadmap", "rewired"];
const MAX_PER_TITLE = 10;

let ready = false;

export async function handleBooks(request, env, ctx, lib, path) {
  if (path === "/books/reserve") return reserve(request, env, lib);
  if (path === "/books/stats") return stats(request, env, lib);
  if (path === "/books/reservations") return exportCsv(request, env, lib);
  return lib.json({ error: "Not found" }, 404, lib.corsAny());
}

async function reserve(request, env, lib) {
  const form = await readForm(request, env, lib, {
    key: "books",
    offMessage: "Bookings aren't switched on yet.",
    closed: () => (closed(env) ? { message: "Bookings for this order have closed." } : null),
  });
  if (form.response) return form.response;
  const { body, cors } = form;
  // Honeypot: people never see this field, simple bots fill it in.
  if (lib.str(body.website, 200)) return lib.json({ ok: true, ref: "BK-00000", updated: false }, 200, cors);

  const v = validate(body, lib);
  if (v.error) return lib.json({ error: v.error }, 400, cors);

  await ensureTables(env);
  const now = new Date().toISOString();
  const existing = await env.DB.prepare("SELECT ref FROM book_reservations WHERE campaign = ?1 AND email = ?2").bind(CAMPAIGN, v.email).first();
  const ref = existing ? existing.ref : newRef();
  await env.DB.prepare(
    "INSERT INTO book_reservations (ref, campaign, created, updated, name, email, phone, delivery, city, items, copies, status) " +
      "VALUES (?1, ?2, ?3, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 'reserved') " +
      "ON CONFLICT (campaign, email) DO UPDATE SET updated = ?3, name = ?4, phone = ?6, delivery = ?7, city = ?8, items = ?9, copies = ?10",
  )
    .bind(ref, CAMPAIGN, now, v.name, v.email, v.phone, v.delivery, v.city, JSON.stringify(v.items), v.copies)
    .run();

  return lib.json({ ok: true, ref, updated: !!existing, copies: v.copies, progress: await progress(env) }, 200, { ...cors, "Cache-Control": "no-store" });
}

async function stats(request, env, lib) {
  const stop = guardStats(request, env);
  if (stop) return stop;
  const cors = lib.corsAny();
  await ensureTables(env);
  return lib.json({ campaign: CAMPAIGN, closed: closed(env), ...(await progress(env)) }, 200, { ...cors, "Cache-Control": "no-store" });
}

async function exportCsv(request, env, lib) {
  const stop = await checkAdmin(request, env, env.BOOKS_ADMIN_TOKEN);
  if (stop) return stop;
  await ensureTables(env);
  const { results } = await env.DB.prepare(
    "SELECT ref, created, updated, name, email, phone, delivery, city, items, copies, status FROM book_reservations WHERE campaign = ?1 ORDER BY created",
  )
    .bind(CAMPAIGN)
    .all();
  const head = ["ref", "created", "updated", "name", "email", "whatsapp", "delivery", "city", ...BOOK_IDS, "copies", "status"];
  const rows = [head];
  for (const r of results) {
    const items = safeParse(r.items);
    rows.push([r.ref, r.created, r.updated, r.name, r.email, r.phone, r.delivery, r.city, ...BOOK_IDS.map((id) => items[id] || 0), r.copies, r.status]);
  }
  return csvFile(rows, `${CAMPAIGN}-reservations.csv`);
}

// ───────────────────────── helpers ─────────────────────────

function validate(b, lib) {
  const name = lib.str(b.name, 80).replace(/\s+/g, " ");
  if (name.length < 2) return { error: "Please enter your name." };
  const email = lib.str(b.email, 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Please enter a valid email address." };
  const digits = lib.str(b.phone, 24).replace(/[\s().-]/g, "");
  if (!/^\+?\d{10,15}$/.test(digits)) return { error: "Please enter a WhatsApp number with 10 to 15 digits." };
  const delivery = b.delivery === "ship" ? "ship" : b.delivery === "campus" ? "campus" : "";
  if (!delivery) return { error: "Choose campus pickup or shipping." };
  const city = delivery === "ship" ? lib.str(b.city, 60) : "";
  if (delivery === "ship" && city.length < 2) return { error: "Tell us which city to ship to." };
  const items = {};
  let copies = 0;
  const raw = b.items && typeof b.items === "object" ? b.items : {};
  for (const id of BOOK_IDS) {
    const n = lib.clampInt(raw[id], 0, MAX_PER_TITLE, 0);
    if (n > 0) {
      items[id] = n;
      copies += n;
    }
  }
  if (!copies) return { error: "Add at least one book." };
  return { name, email, phone: digits, delivery, city, items, copies };
}

// Public progress. The list shows first name + last initial and the books only:
// never email, phone, city or delivery choice.
async function progress(env) {
  const { results } = await env.DB.prepare(
    "SELECT name, items FROM book_reservations WHERE campaign = ?1 AND status != 'cancelled' ORDER BY created",
  )
    .bind(CAMPAIGN)
    .all();
  const copies = Object.fromEntries(BOOK_IDS.map((id) => [id, 0]));
  const list = [];
  for (const r of results) {
    const items = safeParse(r.items);
    const picked = {};
    for (const id of BOOK_IDS) {
      const n = Number(items[id]) || 0;
      copies[id] += n;
      if (n) picked[id] = n;
    }
    list.push({ name: publicName(r.name), items: picked });
  }
  return { bookings: results.length, copies, total_copies: Object.values(copies).reduce((a, b) => a + b, 0), list };
}

function closed(env) {
  const d = (env.BOOKS_CLOSES_ON || "").trim(); // YYYY-MM-DD, India time, inclusive
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const todayIst = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
  return todayIst > d;
}

function newRef() {
  const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return "BK-" + Array.from(bytes, (x) => abc[x % abc.length]).join("");
}

function safeParse(s) {
  try {
    return JSON.parse(s) || {};
  } catch {
    return {};
  }
}

async function ensureTables(env) {
  if (ready || !env.DB) return;
  await env.DB.batch([
    env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS book_reservations (ref TEXT PRIMARY KEY, campaign TEXT NOT NULL, created TEXT NOT NULL, updated TEXT NOT NULL, " +
        "name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, delivery TEXT NOT NULL, city TEXT NOT NULL DEFAULT '', " +
        "items TEXT NOT NULL, copies INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'reserved', UNIQUE (campaign, email))",
    ),
  ]);
  ready = true;
}
