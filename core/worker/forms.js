// Building blocks for forms that collect personal details (bookings, interest
// sign-ups, waitlists). A site keeps its own fields and wording; these helpers
// do the parts every form needs the same way:
//
//   readForm     preflight, POST only, site origin only, DB present, optional
//                "closed" check, per-IP rate limit, JSON body size cap.
//   checkAdmin   Bearer-token guard for a CSV export (switched off while the
//                secret is unset), compared in constant time.
//   csvCell, csvFile  safe CSV (blocks spreadsheet formula injection).

import { json, corsAny, clientKey } from "./http.js";

// Returns { body, cors } when the request may go ahead, or { response } to send.
//   key         rate-limit prefix, e.g. "books"
//   offMessage  shown with 503 while the database isn't bound
//   closed      optional () => { message } | null, checked after the database
export async function readForm(request, env, lib, { key, offMessage, closed, maxBytes = 4096 }) {
  const cors = lib.corsSite(request, env);
  if (request.method === "OPTIONS") return { response: new Response(null, { status: 204, headers: cors }) };
  if (request.method !== "POST") return { response: json({ error: "Use POST" }, 405, { ...cors, Allow: "POST, OPTIONS" }) };
  if (!lib.originAllowed(request, env)) return { response: json({ error: "Origin not allowed" }, 403, cors) };
  if (!env.DB) return { response: json({ error: offMessage }, 503, cors) };
  const shut = closed ? closed() : null;
  if (shut) return { response: json({ error: shut.message }, 410, cors) };

  const limiter = env.HIT_LIMITER || env.MCP_LIMITER;
  if (limiter) {
    const { success } = await limiter.limit({ key: key + ":" + clientKey(request) });
    if (!success) return { response: json({ error: "Too many attempts. Please wait a minute and try again." }, 429, cors) };
  }

  try {
    const raw = await request.text();
    if (raw.length > maxBytes) throw new Error();
    return { body: JSON.parse(raw), cors };
  } catch {
    return { response: json({ error: "Send JSON." }, 400, cors) };
  }
}

// Answers GET requests for public, read-only stats endpoints: preflight,
// GET only, database present. Returns a Response to send, or null to go ahead.
export function guardStats(request, env, { offMessage = "Not configured" } = {}) {
  const cors = corsAny();
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "GET") return json({ error: "Use GET" }, 405, { ...cors, Allow: "GET, OPTIONS" });
  if (!env.DB) return json({ error: offMessage }, 503, cors);
  return null;
}

// Returns a Response to send when the caller may not export, or null to go ahead.
export async function checkAdmin(request, env, token) {
  if (!token) return json({ error: "Export is switched off." }, 404);
  const given = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!(await sameSecret(given, token))) return json({ error: "Unauthorised" }, 401, { "WWW-Authenticate": "Bearer" });
  if (!env.DB) return json({ error: "Not configured" }, 503);
  return null;
}

export async function sameSecret(a, b) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export function csvCell(v) {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = "'" + s; // stop spreadsheet formula injection
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// rows: arrays of cell values; the first row is the header.
export function csvFile(rows, filename) {
  const body = rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
  return new Response(body, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${filename}"`, "Cache-Control": "no-store" },
  });
}

// "Asha Rao" -> "Asha R." for public lists. Never shows more than that.
export function publicName(full) {
  const parts = String(full || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "Someone";
  const first = parts[0].slice(0, 24);
  const last = parts.length > 1 ? " " + parts[parts.length - 1].charAt(0).toUpperCase() + "." : "";
  return first + last;
}
