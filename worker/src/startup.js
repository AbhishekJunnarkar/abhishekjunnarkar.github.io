// Interest and co-build sign-ups for the Arnova Startup Studio page (/startup/).
//
//   POST /startup/interest  Save or update one sign-up for one idea (site origin only).
//   GET  /startup/stats     Public: number of people interested per idea, and per
//                           role. Never names, emails, phone numbers or notes.
//   GET  /startup/leads     All sign-ups as CSV. Needs
//                           "Authorization: Bearer <STARTUP_ADMIN_TOKEN>"
//                           (npx wrangler secret put STARTUP_ADMIN_TOKEN).
//                           Switched off while that secret is unset.
//
// Idea ids are checked against <SITE_URL>/startup/ideas.json (re-read every
// 10 minutes), so adding ideas to _data/startups.yml needs no Worker redeploy.
// Stores personal details (name, email, optional WhatsApp, optional note), one
// row per email per idea. Delete someone on request with:
//   npx wrangler d1 execute site-stats --remote --command "DELETE FROM startup_interest WHERE email = '<email>'"

import { readForm, guardStats, checkAdmin, csvFile } from "../../core/worker/index.js";

const ROLES = ["customer", "cobuild", "backer"];
const IDS_TTL_MS = 10 * 60 * 1000;

let ready = false;
let idCache = { at: 0, ids: null };

export async function handleStartup(request, env, ctx, lib, path) {
  if (path === "/startup/interest") return interest(request, env, lib);
  if (path === "/startup/stats") return stats(request, env, lib);
  if (path === "/startup/leads") return exportCsv(request, env, lib);
  return lib.json({ error: "Not found" }, 404, lib.corsAny());
}

async function interest(request, env, lib) {
  const form = await readForm(request, env, lib, { key: "startup", offMessage: "Sign-ups aren't switched on yet." });
  if (form.response) return form.response;
  const { body, cors } = form;
  if (lib.str(body.website, 200)) return lib.json({ ok: true, updated: false }, 200, cors); // honeypot

  const v = await validate(body, env, lib);
  if (v.error) return lib.json({ error: v.error }, 400, cors);

  await ensureTables(env);
  const now = new Date().toISOString();
  const existing = await env.DB.prepare("SELECT 1 AS x FROM startup_interest WHERE idea = ?1 AND email = ?2").bind(v.idea, v.email).first();
  await env.DB.prepare(
    "INSERT INTO startup_interest (idea, email, created, updated, name, phone, role, note) VALUES (?1, ?2, ?3, ?3, ?4, ?5, ?6, ?7) " +
      "ON CONFLICT (idea, email) DO UPDATE SET updated = ?3, name = ?4, phone = ?5, role = ?6, note = ?7",
  )
    .bind(v.idea, v.email, now, v.name, v.phone, v.role, v.note)
    .run();
  const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM startup_interest WHERE idea = ?1").bind(v.idea).first();
  return lib.json({ ok: true, updated: !!existing, count: row ? row.n : 0 }, 200, { ...cors, "Cache-Control": "no-store" });
}

async function stats(request, env, lib) {
  const stop = guardStats(request, env);
  if (stop) return stop;
  const cors = lib.corsAny();
  await ensureTables(env);
  const { results } = await env.DB.prepare("SELECT idea, role, COUNT(*) AS n FROM startup_interest GROUP BY idea, role").all();
  const counts = {}, roles = {};
  for (const r of results) {
    counts[r.idea] = (counts[r.idea] || 0) + r.n;
    (roles[r.idea] = roles[r.idea] || {})[r.role] = r.n;
  }
  return lib.json({ counts, roles }, 200, { ...cors, "Cache-Control": "public, max-age=60" });
}

async function exportCsv(request, env, lib) {
  const stop = await checkAdmin(request, env, env.STARTUP_ADMIN_TOKEN);
  if (stop) return stop;
  await ensureTables(env);
  const { results } = await env.DB.prepare("SELECT idea, role, created, updated, name, email, phone, note FROM startup_interest ORDER BY idea, created").all();
  const head = ["idea", "role", "created", "updated", "name", "email", "whatsapp", "note"];
  const rows = [head, ...results.map((r) => head.map((k) => (k === "whatsapp" ? r.phone : r[k])))];
  return csvFile(rows, "startup-interest.csv");
}

// ───────────────────────── helpers ─────────────────────────

async function validate(b, env, lib) {
  const idea = lib.str(b.idea, 60);
  if (!/^[a-z0-9-]{2,60}$/.test(idea)) return { error: "Unknown idea." };
  const ids = await knownIds(env, lib);
  if (ids && !ids.has(idea)) return { error: "Unknown idea." };
  const role = ROLES.includes(b.role) ? b.role : "";
  if (!role) return { error: "Choose how you'd like to be involved." };
  const name = lib.str(b.name, 80).replace(/\s+/g, " ");
  if (name.length < 2) return { error: "Please enter your name." };
  const email = lib.str(b.email, 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Please enter a valid email address." };
  const phone = lib.str(b.phone, 24).replace(/[\s().-]/g, "");
  if (phone && !/^\+?\d{10,15}$/.test(phone)) return { error: "Please enter a WhatsApp number with 10 to 15 digits, or leave it blank." };
  const note = lib.str(b.note, 500);
  return { idea, role, name, email, phone, note };
}

// The ids the site publishes. If the site can't be reached, fall back to the
// format check alone rather than turning sign-ups away.
async function knownIds(env, lib) {
  if (idCache.ids && Date.now() - idCache.at < IDS_TTL_MS) return idCache.ids;
  try {
    const r = await fetch(lib.siteUrl(env) + "/startup/ideas.json", { cf: { cacheTtl: 300 } });
    if (r.ok) {
      const d = await r.json();
      if (Array.isArray(d.ids) && d.ids.length) idCache = { at: Date.now(), ids: new Set(d.ids) };
    }
  } catch {}
  return idCache.ids;
}

async function ensureTables(env) {
  if (ready || !env.DB) return;
  await env.DB.batch([
    env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS startup_interest (idea TEXT NOT NULL, email TEXT NOT NULL, created TEXT NOT NULL, updated TEXT NOT NULL, " +
        "name TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', role TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', PRIMARY KEY (idea, email))",
    ),
  ]);
  ready = true;
}
