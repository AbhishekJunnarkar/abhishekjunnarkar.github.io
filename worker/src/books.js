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
  const cors = lib.corsSite(request, env);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return lib.json({ error: "Use POST" }, 405, { ...cors, Allow: "POST, OPTIONS" });
  if (!lib.originAllowed(request, env)) return lib.json({ error: "Origin not allowed" }, 403, cors);
  if (!env.DB) return lib.json({ error: "Bookings aren't switched on yet." }, 503, cors);
  if (closed(env)) return lib.json({ error: "Bookings for this order have closed." }, 410, cors);

  const limiter = env.HIT_LIMITER || env.MCP_LIMITER;
  if (limiter) {
    const { success } = await limiter.limit({ key: "books:" + lib.clientKey(request) });
    if (!success) return lib.json({ error: "Too many attempts. Please wait a minute and try again." }, 429, cors);
  }

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 4096) throw new Error();
    body = JSON.parse(raw);
  } catch {
    return lib.json({ error: "Send JSON." }, 400, cors);
  }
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
  const cors = lib.corsAny();
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "GET") return lib.json({ error: "Use GET" }, 405, { ...cors, Allow: "GET, OPTIONS" });
  if (!env.DB) return lib.json({ error: "Not configured" }, 503, cors);
  await ensureTables(env);
  return lib.json({ campaign: CAMPAIGN, closed: closed(env), ...(await progress(env)) }, 200, { ...cors, "Cache-Control": "no-store" });
}

async function exportCsv(request, env, lib) {
  const token = env.BOOKS_ADMIN_TOKEN;
  if (!token) return lib.json({ error: "Export is switched off." }, 404);
  const given = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!(await sameSecret(given, token))) return lib.json({ error: "Unauthorised" }, 401, { "WWW-Authenticate": "Bearer" });
  if (!env.DB) return lib.json({ error: "Not configured" }, 503);
  await ensureTables(env);
  const { results } = await env.DB.prepare(
    "SELECT ref, created, updated, name, email, phone, delivery, city, items, copies, status FROM book_reservations WHERE campaign = ?1 ORDER BY created",
  )
    .bind(CAMPAIGN)
    .all();
  const head = ["ref", "created", "updated", "name", "email", "whatsapp", "delivery", "city", ...BOOK_IDS, "copies", "status"];
  const lines = [head.join(",")];
  for (const r of results) {
    const items = safeParse(r.items);
    const row = [r.ref, r.created, r.updated, r.name, r.email, r.phone, r.delivery, r.city, ...BOOK_IDS.map((id) => items[id] || 0), r.copies, r.status];
    lines.push(row.map(csvCell).join(","));
  }
  return new Response(lines.join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${CAMPAIGN}-reservations.csv"`, "Cache-Control": "no-store" },
  });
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

function publicName(full) {
  const parts = String(full || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "Someone";
  const first = parts[0].slice(0, 24);
  const last = parts.length > 1 ? " " + parts[parts.length - 1].charAt(0).toUpperCase() + "." : "";
  return first + last;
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

async function sameSecret(a, b) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

function safeParse(s) {
  try {
    return JSON.parse(s) || {};
  } catch {
    return {};
  }
}

function csvCell(v) {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = "'" + s; // stop spreadsheet formula injection
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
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
