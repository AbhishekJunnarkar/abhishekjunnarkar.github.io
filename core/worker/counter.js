// Anonymous page-view counter on Cloudflare D1.
//
//   POST /hit           Count one page view (site origin only). No cookies, IPs
//                       or user agents are stored. Returns page and site totals.
//   GET  /stats         Totals for one path, without counting.
//   GET  /stats/series  Daily site views and MCP tool calls (?days=1-90),
//                       tool totals and top pages, for a live dashboard.
//
// Tables (create with migrations/0001_page_views.sql in the site's worker):
//   page_views(path, day, views) and page_totals(path, views, first_seen, last_seen).
//   path '*' = whole site, 'mcp:<tool>' = MCP tool calls, 'mcp:*' = all of them.
//
// Bindings: DB (D1), optional HIT_LIMITER (rate limit).

import { json, corsAny, clampInt, clientKey } from "./http.js";

export function createCounter(lib) {
  async function handleHit(request, env) {
    const cors = lib.corsSite(request, env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return json({ error: "Use POST" }, 405, { ...cors, Allow: "POST, OPTIONS" });
    if (!env.DB) return json({ error: "Counter not configured" }, 503, cors);
    if (!lib.originAllowed(request, env)) return json({ error: "Origin not allowed" }, 403, cors);

    let path;
    try {
      const raw = await request.text();
      if (raw.length > 2048) throw new Error();
      path = normalisePath(JSON.parse(raw).path);
    } catch {
      path = null;
    }
    if (!path) return json({ error: "Bad path" }, 400, cors);

    let count = !isBot(request);
    if (count && env.HIT_LIMITER) {
      const { success } = await env.HIT_LIMITER.limit({ key: clientKey(request) });
      count = success;
    }
    if (count) await increment(env, path);
    return json(await readCounts(env, path), 200, { ...cors, "Cache-Control": "no-store" });
  }

  async function handleStats(request, env) {
    const cors = corsAny();
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "GET") return json({ error: "Use GET" }, 405, { ...cors, Allow: "GET, OPTIONS" });
    if (!env.DB) return json({ error: "Counter not configured" }, 503, cors);
    const path = normalisePath(new URL(request.url).searchParams.get("path") || "/");
    if (!path) return json({ error: "Bad path" }, 400, cors);
    return json(await readCounts(env, path), 200, { ...cors, "Cache-Control": "public, max-age=30" });
  }

  // Daily history for a live dashboard. Only aggregate counts per day and
  // per public page path leave the database: nothing about any visitor.
  async function handleSeries(request, env) {
    const cors = corsAny();
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "GET") return json({ error: "Use GET" }, 405, { ...cors, Allow: "GET, OPTIONS" });
    if (!env.DB) return json({ error: "Counter not configured" }, 503, cors);
    const days = clampInt(new URL(request.url).searchParams.get("days"), 1, 90, 30);
    const end = lib.today();
    const startDate = new Date(end + "T00:00:00Z");
    startDate.setUTCDate(startDate.getUTCDate() - (days - 1));
    const start = startDate.toISOString().slice(0, 10);

    const [daily, totals, top] = await env.DB.batch([
      env.DB.prepare("SELECT path, day, views FROM page_views WHERE day >= ?1 AND path IN ('*', 'mcp:*')").bind(start),
      env.DB.prepare("SELECT path, views, first_seen FROM page_totals WHERE path = '*' OR path LIKE 'mcp:%'"),
      env.DB.prepare("SELECT path, SUM(views) AS views FROM page_views WHERE day >= ?1 AND path <> '*' AND path NOT LIKE 'mcp:%' GROUP BY path ORDER BY views DESC LIMIT 5").bind(start),
    ]);

    const byDay = new Map();
    for (let d = new Date(startDate); d.toISOString().slice(0, 10) <= end; d.setUTCDate(d.getUTCDate() + 1)) {
      byDay.set(d.toISOString().slice(0, 10), { day: d.toISOString().slice(0, 10), site: 0, mcp: 0 });
    }
    for (const r of daily.results) {
      const row = byDay.get(r.day);
      if (row) row[r.path === "*" ? "site" : "mcp"] = r.views;
    }
    const tools = {};
    let site = null, mcpAll = 0;
    for (const r of totals.results) {
      if (r.path === "*") site = r;
      else if (r.path === "mcp:*") mcpAll = r.views;
      else tools[r.path.slice(4)] = r.views;
    }
    return json(
      {
        days,
        series: [...byDay.values()],
        site_views: site?.views || 0,
        mcp_tool_calls: mcpAll,
        mcp_by_tool: tools,
        top_pages: top.results.map((r) => ({ path: r.path, views: r.views })),
        counting_since: site?.first_seen ? site.first_seen.slice(0, 10) : null,
      },
      200,
      { ...cors, "Cache-Control": "public, max-age=60" },
    );
  }

  // One row per (path, day) for history, plus running totals for fast reads.
  // '*' is the whole-site total; 'mcp:*' rows count MCP tool calls.
  async function increment(env, key) {
    const day = lib.today();
    const now = new Date().toISOString();
    const keys = key.startsWith("mcp:") ? [key, "mcp:*"] : [key, "*"];
    const stmts = [];
    for (const k of keys) {
      stmts.push(
        env.DB.prepare("INSERT INTO page_views (path, day, views) VALUES (?1, ?2, 1) ON CONFLICT (path, day) DO UPDATE SET views = views + 1").bind(k, day),
        env.DB.prepare("INSERT INTO page_totals (path, views, first_seen, last_seen) VALUES (?1, 1, ?2, ?2) ON CONFLICT (path) DO UPDATE SET views = views + 1, last_seen = ?2").bind(k, now),
      );
    }
    await env.DB.batch(stmts);
  }

  // Counts in the background (e.g. an MCP tool call) without slowing the reply.
  function recordCount(env, ctx, key) {
    if (!env.DB) return;
    const p = increment(env, key).catch((err) => console.error("count failed", err && err.message));
    if (ctx && ctx.waitUntil) ctx.waitUntil(p);
  }

  async function readCounts(env, path) {
    const { results } = await env.DB.prepare("SELECT path, views, first_seen FROM page_totals WHERE path IN (?1, '*', 'mcp:*')").bind(path).all();
    const get = (k) => results.find((r) => r.path === k);
    const site = get("*");
    return {
      path,
      page_views: get(path)?.views || 0,
      site_views: site?.views || 0,
      mcp_tool_calls: get("mcp:*")?.views || 0,
      counting_since: site?.first_seen ? site.first_seen.slice(0, 10) : null,
    };
  }

  return { handleHit, handleStats, handleSeries, recordCount };
}

function normalisePath(p) {
  if (typeof p !== "string") return null;
  let s = p.split(/[?#]/)[0].trim();
  try {
    s = decodeURI(s);
  } catch {
    return null;
  }
  s = s.replace(/\/index\.html$/, "/").replace(/\/{2,}/g, "/");
  if (!s.startsWith("/") || s.length > 200) return null;
  if (!/^\/[A-Za-z0-9\-._~/]*$/.test(s)) return null;
  if (s.includes("..")) return null;
  return s;
}

function isBot(request) {
  const ua = request.headers.get("User-Agent") || "";
  return !ua || /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|httpclient/i.test(ua);
}
