// Public, read-only MCP server and anonymous page-view counter for
// abhishekjunnarkar.github.io, running on Cloudflare Workers.
//
//   POST /mcp     Model Context Protocol over Streamable HTTP (JSON responses).
//                 Works with stateless 2026-07-28 clients and with older clients
//                 that use the initialize handshake (2025-03-26 to 2025-11-25).
//   GET  /mcp/server-card  MCP Server Card (SEP-2127) for registries and clients.
//   POST /hit     Count one page view for a path on the site. No cookies, no IP
//                 or user-agent stored. Returns the page and site totals.
//   GET  /stats   Read the totals for a path without counting.
//   GET  /stats/series  Daily site views and MCP tool calls for the /live/
//                 dashboard (?days=1-90, default 30), tool totals, top pages.
//   POST /ask     "Ask my work": cited answers from a small agent pipeline on
//                 free model tiers (see src/ask.js). GET /ask/stats = telemetry.
//   POST /books/reserve  Cohort book pre-orders, reserve now and pay later
//                 (see src/books.js). GET /books/stats = public progress only.
//   POST /startup/interest  Interest and co-build sign-ups for /startup/
//                 (see src/startup.js). GET /startup/stats = counts only.
//
// Content comes from <SITE_URL>/mcp/index.json, which Jekyll rebuilds on every
// push, so new stories reach the MCP tools without redeploying this Worker.
// Counts live in Cloudflare D1, so they survive redeploys of the site and Worker.

import { handleAsk, handleAskStats } from "./ask.js";
import { handleBooks } from "./books.js";
import { handleStartup } from "./startup.js";

const SERVER_INFO = { name: "abhishek-junnarkar-site", title: "Abhishek Junnarkar: field notes and stories", version: "1.0.0" };
const MODERN = "2026-07-28";
const LEGACY = ["2025-11-25", "2025-06-18", "2025-03-26"];
const SUPPORTED = [MODERN, ...LEGACY];
const INDEX_TTL_MS = 5 * 60 * 1000;
const MAX_BODY = 64 * 1024;
const MAX_TEXT = 30000;
const TIME_ZONE = "Asia/Kolkata";

const INSTRUCTIONS =
  "Read-only access to Abhishek Junnarkar's public writing: stories on agentic AI, MCP, RAG, AI governance and leadership, " +
  "and The Architect's Field Manual (architecture notes with trade-offs and design-review questions). " +
  "Use `search` to find relevant pieces, then `fetch` to read one. Always cite the page URL. " +
  "Some stories hold only the opening; their original_url points to the full text on Medium. " +
  "Views are the author's own and do not represent any employer.";

const TOOLS = [
  {
    name: "search",
    title: "Search the writing",
    description:
      "Search Abhishek Junnarkar's stories and Field Manual notes by keywords or a question. Returns the best matches with an id, title, URL and a short snippet. Follow up with `fetch` to read one.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Keywords or a question, e.g. 'MCP server design trade-offs'.", minLength: 1, maxLength: 300 },
        type: { type: "string", enum: ["any", "story", "field_note", "topic_summary"], description: "Limit to one kind of content. Default: any." },
        limit: { type: "integer", minimum: 1, maximum: 10, description: "How many results to return. Default 5." },
      },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "fetch",
    title: "Read one piece",
    description:
      "Read the full text of one story or Field Manual note, by the id from `search` or `list_writing` (or its page URL). Returns the text with title, URL, date, series and tags.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "A document id such as 'note:mcp-server-design', or the page URL.", minLength: 1, maxLength: 300 } },
      required: ["id"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "list_writing",
    title: "List the writing",
    description:
      "List stories, Field Manual notes and planned Field Manual topics, newest first, optionally filtered by type, series name or tag. Use it to see what exists before searching.",
    inputSchema: {
      type: "object",
      properties: {
        type: { type: "string", enum: ["any", "story", "field_note", "topic_summary"], description: "Default: any." },
        series: { type: "string", maxLength: 100, description: "Part of a series name, e.g. 'Agentic' or 'Field Manual'." },
        tag: { type: "string", maxLength: 60, description: "A tag, e.g. 'MCP' or 'RAG'." },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "about_author",
    title: "About the author",
    description: "A short public summary of who Abhishek Junnarkar is, the series he writes, and links to his portfolio, speaking page, LinkedIn, GitHub and Medium.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    try {
      if (path === "/mcp") return await handleMcp(request, env, ctx);
      if (path === "/mcp/server-card") return serverCard(request, env);
      if (path === "/hit") return await handleHit(request, env, ctx);
      if (path === "/stats") return await handleStats(request, env);
      if (path === "/stats/series") return await handleSeries(request, env);
      if (path === "/ask") return await handleAsk(request, env, ctx, LIB);
      if (path === "/ask/stats") return await handleAskStats(request, env, LIB);
      if (path.startsWith("/books/")) return await handleBooks(request, env, ctx, LIB, path);
      if (path.startsWith("/startup/")) return await handleStartup(request, env, ctx, LIB, path);
      if (path === "/" && request.method === "GET") {
        return json(
          {
            name: SERVER_INFO.title,
            mcp_endpoint: `${url.origin}/mcp`,
            transport: "streamable-http",
            protocol_versions: SUPPORTED,
            auth: "none (read-only, public content)",
            docs: `${siteUrl(env)}/mcp/`,
          },
          200,
          corsAny(),
        );
      }
      return json({ error: "Not found" }, 404, corsAny());
    } catch (err) {
      console.error("unhandled", err && err.stack ? err.stack : String(err));
      return json({ error: "Internal error" }, 500, corsAny());
    }
  },
};

// MCP Server Card (SEP-2127) at the reserved <streamable-http-url>/server-card
// location. Mirrors mcp/server-card.json on the site and server.json (the
// official MCP Registry entry); keep the three in step.
function serverCard(request, env) {
  const cors = corsAny();
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "GET") return json({ error: "Use GET" }, 405, { ...cors, Allow: "GET, OPTIONS" });
  const origin = new URL(request.url).origin;
  const site = siteUrl(env);
  const card = {
    $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
    name: "io.github.AbhishekJunnarkar/field-notes",
    title: SERVER_INFO.title,
    description: "Search and read Abhishek Junnarkar's stories and architecture notes on agentic AI, MCP and RAG.",
    version: SERVER_INFO.version,
    websiteUrl: `${site}/mcp/`,
    repository: { url: "https://github.com/AbhishekJunnarkar/abhishekjunnarkar.github.io", source: "github", subfolder: "worker" },
    icons: [{ src: `${site}/images/profile.png`, mimeType: "image/png", sizes: ["271x271"] }],
    remotes: [{ type: "streamable-http", url: `${origin}/mcp`, supportedProtocolVersions: SUPPORTED }],
  };
  return new Response(JSON.stringify(card, null, 2), {
    status: 200,
    headers: { "Content-Type": "application/mcp-server-card+json", "Cache-Control": "public, max-age=3600", ...cors },
  });
}

// ───────────────────────────── MCP ─────────────────────────────

async function handleMcp(request, env, ctx) {
  const cors = corsAny();
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "Method not allowed. Send MCP JSON-RPC requests with POST." } }, 405, { ...cors, Allow: "POST, OPTIONS" });
  }

  if (env.MCP_LIMITER) {
    const { success } = await env.MCP_LIMITER.limit({ key: clientKey(request) });
    if (!success) return json({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "Rate limit exceeded. Try again in a minute." } }, 429, { ...cors, "Retry-After": "60" });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Request too large" } }, 413, cors);
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400, cors);
  }

  const headerVersion = request.headers.get("MCP-Protocol-Version");
  const messages = Array.isArray(body) ? body : [body];
  if (messages.length === 0 || messages.length > 20) return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } }, 400, cors);

  const responses = [];
  let status = 200;
  for (const msg of messages) {
    const out = await handleMessage(msg, headerVersion, env, ctx);
    if (!out) continue; // notification or response: nothing to send back
    responses.push(out.body);
    if (out.status && out.status !== 200 && messages.length === 1) status = out.status;
  }
  if (responses.length === 0) return new Response(null, { status: 202, headers: cors });
  return json(Array.isArray(body) ? responses : responses[0], status, cors);
}

async function handleMessage(msg, headerVersion, env, ctx) {
  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0") {
    return { status: 400, body: rpcError(msg && msg.id, -32600, "Invalid request") };
  }
  const isRequest = typeof msg.method === "string" && msg.id !== undefined && msg.id !== null;
  if (!isRequest) return null; // notifications (e.g. notifications/initialized, cancelled) and stray responses

  const { id, method } = msg;
  const params = msg.params && typeof msg.params === "object" ? msg.params : {};
  const meta = params._meta && typeof params._meta === "object" ? params._meta : {};
  const metaVersion = meta["io.modelcontextprotocol/protocolVersion"];
  const modern = typeof metaVersion === "string";

  if (modern) {
    if (headerVersion && headerVersion !== metaVersion) {
      return { status: 400, body: rpcError(id, -32020, "MCP-Protocol-Version header does not match _meta protocolVersion", { header: headerVersion, body: metaVersion }) };
    }
    if (!SUPPORTED.includes(metaVersion)) {
      return { status: 400, body: rpcError(id, -32022, "Unsupported protocol version", { supported: SUPPORTED, requested: metaVersion }) };
    }
  } else if (headerVersion && !SUPPORTED.includes(headerVersion) && method !== "initialize") {
    return { status: 400, body: rpcError(id, -32022, "Unsupported protocol version", { supported: SUPPORTED, requested: headerVersion }) };
  }

  const done = (result) => ({ status: 200, body: { jsonrpc: "2.0", id, result: { resultType: "complete", ...result, _meta: { "io.modelcontextprotocol/serverInfo": SERVER_INFO } } } });
  const cacheable = { ttlMs: 3600000, cacheScope: "public" };

  switch (method) {
    case "initialize": {
      const asked = params.protocolVersion;
      const protocolVersion = LEGACY.includes(asked) ? asked : LEGACY[0];
      return done({ protocolVersion, capabilities: { tools: { listChanged: false } }, serverInfo: SERVER_INFO, instructions: INSTRUCTIONS });
    }
    case "server/discover":
      return done({ supportedVersions: SUPPORTED, capabilities: { tools: { listChanged: false } }, instructions: INSTRUCTIONS, ...cacheable });
    case "ping":
      return done({});
    case "tools/list":
      return done({ tools: TOOLS, ...cacheable });
    case "tools/call": {
      const name = params.name;
      const tool = TOOLS.find((t) => t.name === name);
      if (!tool) return { status: 200, body: rpcError(id, -32602, `Unknown tool: ${String(name).slice(0, 60)}`) };
      const args = params.arguments && typeof params.arguments === "object" ? params.arguments : {};
      recordCount(env, ctx, `mcp:${name}`);
      try {
        return done(await callTool(name, args, env));
      } catch (err) {
        console.error("tool error", name, err && err.message);
        return done({ isError: true, content: [{ type: "text", text: `The ${name} tool failed: ${err && err.message ? err.message : "unknown error"}` }] });
      }
    }
    default:
      // Modern clients expect HTTP 404 for an unknown method; older clients read the JSON-RPC error.
      return { status: modern ? 404 : 200, body: rpcError(id, -32601, `Method not found: ${String(method).slice(0, 60)}`) };
  }
}

async function callTool(name, args, env) {
  const index = await loadIndex(env);
  switch (name) {
    case "search": {
      const query = str(args.query, 300);
      if (!query) throw new Error("query is required");
      const limit = clampInt(args.limit, 1, 10, 5);
      const results = search(index, query, str(args.type, 20) || "any", limit);
      return toolResult({ results });
    }
    case "fetch": {
      const doc = findDoc(index, str(args.id, 300));
      if (!doc) throw new Error("No document with that id. Use search or list_writing to find ids.");
      const text = doc.text.length > MAX_TEXT ? doc.text.slice(0, MAX_TEXT) + " [truncated: read the rest at the URL]" : doc.text;
      return toolResult({
        id: doc.id,
        title: doc.title,
        text,
        url: doc.url,
        metadata: {
          type: doc.type,
          subtitle: doc.subtitle,
          description: doc.description,
          date: doc.date,
          series: doc.series,
          tags: doc.tags,
          full_text_on_site: doc.full_text,
          original_url: doc.original_url || undefined,
          note: doc.full_text ? undefined : doc.type === "story" ? "Only the opening is on this site; the full story is at original_url." : "This is a summary of a planned note.",
        },
      });
    }
    case "list_writing": {
      const type = str(args.type, 20) || "any";
      const series = str(args.series, 100).toLowerCase();
      const tag = str(args.tag, 60).toLowerCase();
      const items = index.documents
        .filter((d) => type === "any" || d.type === type)
        .filter((d) => !series || d.series.toLowerCase().includes(series))
        .filter((d) => !tag || d.tags.some((t) => t.toLowerCase() === tag))
        .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
        .map((d) => ({ id: d.id, type: d.type, title: d.title, url: d.url, date: d.date || undefined, series: d.series, tags: d.tags.length ? d.tags : undefined }));
      return toolResult({ count: items.length, items });
    }
    case "about_author":
      return toolResult({
        ...index.author,
        series: index.series.map((s) => ({ name: s.name, about: s.blurb })),
        site: index.site,
        counts: {
          stories: index.documents.filter((d) => d.type === "story").length,
          field_notes: index.documents.filter((d) => d.type === "field_note").length,
          planned_topics: index.documents.filter((d) => d.type === "topic_summary").length,
        },
      });
  }
  throw new Error("Unknown tool");
}

function toolResult(data) {
  return { content: [{ type: "text", text: JSON.stringify(data) }], structuredContent: data };
}

// ───────────────────────── Content index ─────────────────────────

let cached = null; // { at, data }

async function loadIndex(env) {
  if (cached && Date.now() - cached.at < INDEX_TTL_MS) return cached.data;
  const src = env.INDEX_URL || `${siteUrl(env)}/mcp/index.json`;
  let res;
  try {
    res = await fetch(src, { cf: { cacheTtl: 300, cacheEverything: true } });
  } catch (err) {
    if (cached) return cached.data;
    throw new Error("Could not load the site index");
  }
  if (!res.ok) {
    if (cached) return cached.data;
    throw new Error(`Could not load the site index (HTTP ${res.status})`);
  }
  const data = prepare(await res.json());
  cached = { at: Date.now(), data };
  return data;
}

function prepare(raw) {
  const documents = (raw.documents || []).map((d) => {
    const doc = {
      id: String(d.id || ""),
      type: String(d.type || "story"),
      title: String(d.title || ""),
      subtitle: String(d.subtitle || ""),
      description: String(d.description || ""),
      url: String(d.url || ""),
      date: String(d.date || ""),
      series: String(d.series || ""),
      tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
      full_text: d.full_text !== false,
      original_url: String(d.original_url || ""),
      text: String(d.text || ""),
    };
    doc._title = tokens(`${doc.title} ${doc.subtitle}`);
    doc._tags = tokens(doc.tags.join(" "));
    doc._desc = tokens(`${doc.description} ${doc.series}`);
    doc._text = termFreq(tokens(doc.text));
    doc._lower = `${doc.title} ${doc.subtitle} ${doc.text}`.toLowerCase();
    return doc;
  });
  return { site: raw.site || {}, author: raw.author || {}, series: raw.series || [], documents };
}

const STOP = new Set(
  "a an and are as at be by can do does for from has have how i in is it its me my of on or should the this to was what when where which who why will with you your about into than that them then there these they".split(" "),
);

function tokens(s) {
  return String(s)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .split(" ")
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(stem);
}

function stem(t) {
  if (t.length > 4 && t.endsWith("ies")) return t.slice(0, -3) + "y";
  if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) return t.slice(0, -1);
  return t;
}

function termFreq(list) {
  const m = new Map();
  for (const t of list) m.set(t, (m.get(t) || 0) + 1);
  return m;
}

function search(index, query, type, limit) {
  const q = [...new Set(tokens(query))];
  const phrase = query.toLowerCase().trim();
  const docs = index.documents.filter((d) => type === "any" || d.type === type);
  const n = docs.length || 1;
  const scored = [];
  for (const d of docs) {
    let score = 0;
    let matched = 0;
    for (const t of q) {
      const df = docs.reduce((acc, x) => acc + (x._text.has(t) || x._title.includes(t) ? 1 : 0), 0);
      const idf = Math.log(1 + n / (1 + df));
      let s = 0;
      if (d._title.includes(t)) s += 6;
      if (d._tags.includes(t)) s += 4;
      if (d._desc.includes(t)) s += 2.5;
      const tf = d._text.get(t) || 0;
      if (tf) s += 1 + Math.log(tf);
      if (s > 0) matched++;
      score += s * idf;
    }
    if (!score) continue;
    if (q.length > 1) score *= 0.5 + matched / q.length; // reward covering more of the query
    if (phrase.length > 3 && d._lower.includes(phrase)) score *= 1.5;
    if (d.type === "topic_summary") score *= 0.6; // prefer written pieces over plans
    scored.push({ d, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ d, score }) => ({
    id: d.id,
    title: d.title,
    url: d.url,
    type: d.type,
    date: d.date || undefined,
    series: d.series,
    snippet: snippet(d, q),
    score: Math.round(score * 10) / 10,
  }));
}

function snippet(d, q) {
  const text = d.text || d.description;
  const lower = text.toLowerCase();
  let at = -1;
  for (const t of q) {
    const i = lower.indexOf(t);
    if (i >= 0 && (at < 0 || i < at)) at = i;
  }
  if (at < 0) return d.description || text.slice(0, 240);
  const start = Math.max(0, at - 100);
  return (start > 0 ? "…" : "") + text.slice(start, start + 260).trim() + (start + 260 < text.length ? "…" : "");
}

function findDoc(index, id) {
  if (!id) return null;
  const want = id.trim();
  const byId = index.documents.find((d) => d.id === want);
  if (byId) return byId;
  const norm = (u) => u.replace(/^https?:\/\/[^/]+/, "").replace(/[#?].*$/, "").replace(/\/+$/, "");
  const path = norm(want);
  return (
    index.documents.find((d) => d.type !== "topic_summary" && norm(d.url) === path) ||
    index.documents.find((d) => d.id.split(":")[1] === want) ||
    null
  );
}

// ───────────────────────── Page-view counter ─────────────────────────

async function handleHit(request, env, ctx) {
  const cors = corsSite(request, env);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return json({ error: "Use POST" }, 405, { ...cors, Allow: "POST, OPTIONS" });
  if (!env.DB) return json({ error: "Counter not configured" }, 503, cors);
  if (!originAllowed(request, env)) return json({ error: "Origin not allowed" }, 403, cors);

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

// Daily history for the /live/ dashboard. Only aggregate counts per day and
// per public page path leave the database: nothing about any visitor.
async function handleSeries(request, env) {
  const cors = corsAny();
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "GET") return json({ error: "Use GET" }, 405, { ...cors, Allow: "GET, OPTIONS" });
  if (!env.DB) return json({ error: "Counter not configured" }, 503, cors);
  const days = clampInt(new URL(request.url).searchParams.get("days"), 1, 90, 30);
  const end = today();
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
  const day = today();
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

function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

// ───────────────────────────── Helpers ─────────────────────────────

function siteUrl(env) {
  return (env.SITE_URL || "https://abhishekjunnarkar.github.io").replace(/\/+$/, "");
}

function allowedOrigins(env) {
  return (env.ALLOWED_ORIGINS || siteUrl(env)).split(",").map((s) => s.trim().replace(/\/+$/, "")).filter(Boolean);
}

function originAllowed(request, env) {
  const origin = request.headers.get("Origin");
  return !!origin && allowedOrigins(env).includes(origin);
}

function corsSite(request, env) {
  const origin = request.headers.get("Origin");
  const h = { "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" };
  if (origin && allowedOrigins(env).includes(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}

function corsAny() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id, Authorization",
    "Access-Control-Max-Age": "86400",
  };
}

// The rate-limit key is the caller's IP. It is used in memory by Cloudflare's
// limiter only and never written to the database.
function clientKey(request) {
  return request.headers.get("CF-Connecting-IP") || "unknown";
}

function rpcError(id, code, message, data) {
  const error = { code, message };
  if (data !== undefined) error.data = data;
  return { jsonrpc: "2.0", id: id === undefined ? null : id, error };
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...headers } });
}

function str(v, max) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function clampInt(v, min, max, dflt) {
  const n = Number.isInteger(v) ? v : parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
}

// Helpers shared with src/ask.js.
const LIB = { corsSite, corsAny, originAllowed, json, clientKey, str, today, clampInt, loadIndex, search, findDoc, tokens, siteUrl };
