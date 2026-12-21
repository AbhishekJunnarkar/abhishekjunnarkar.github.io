// Smoke test against a running Worker.
//   Local:    npm run dev   (in another terminal), then npm test
//   Deployed: BASE=https://abhishek-mcp.<subdomain>.workers.dev ORIGIN=https://abhishekjunnarkar.github.io npm test
const BASE = (process.env.BASE || "http://localhost:8787").replace(/\/+$/, "");
const ORIGIN = process.env.ORIGIN || "https://abhishekjunnarkar.github.io";
let failed = 0;
const ok = (cond, msg) => { console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`); if (!cond) failed++; };

async function rpc(method, params = {}, { version, headers = {}, id = 1 } = {}) {
  const h = { "Content-Type": "application/json", Accept: "application/json, text/event-stream", ...headers };
  if (version) h["MCP-Protocol-Version"] = version;
  const res = await fetch(`${BASE}/mcp`, { method: "POST", headers: h, body: JSON.stringify({ jsonrpc: "2.0", id, method, params }) });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}
const modernMeta = { "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {}, "io.modelcontextprotocol/clientInfo": { name: "smoke", version: "1" } };
const payload = (r) => JSON.parse(r.body.result.content[0].text);

// Legacy handshake (2025-xx clients such as today's Claude and ChatGPT connectors)
let r = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "smoke", version: "1" } });
ok(r.status === 200 && r.body.result.protocolVersion === "2025-06-18", "initialize negotiates 2025-06-18");
ok(!!r.body.result.capabilities.tools, "initialize advertises tools");
r = await rpc("initialize", { protocolVersion: "2099-01-01", capabilities: {}, clientInfo: { name: "smoke", version: "1" } });
ok(r.body.result.protocolVersion === "2025-11-25", "initialize falls back to newest legacy version");
let res = await fetch(`${BASE}/mcp`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) });
ok(res.status === 202, "notification returns 202");
res = await fetch(`${BASE}/mcp`);
ok(res.status === 405, "GET /mcp returns 405");
res = await fetch(`${BASE}/mcp/server-card`, { headers: { Accept: "application/mcp-server-card+json" } });
const card = res.ok ? await res.json() : {};
ok(res.status === 200 && card.remotes?.[0]?.url === `${BASE}/mcp`, "GET /mcp/server-card returns the Server Card");

// Stateless 2026-07-28 clients
r = await rpc("server/discover", { _meta: modernMeta }, { version: "2026-07-28" });
ok(r.status === 200 && r.body.result.supportedVersions.includes("2026-07-28"), "server/discover lists 2026-07-28");
r = await rpc("tools/list", { _meta: modernMeta }, { version: "2025-11-25" });
ok(r.status === 400 && r.body.error.code === -32020, "header/_meta mismatch is rejected");
r = await rpc("tools/list", { _meta: { ...modernMeta, "io.modelcontextprotocol/protocolVersion": "1900-01-01" } }, { version: "1900-01-01" });
ok(r.status === 400 && r.body.error.code === -32022, "unsupported version is rejected");
r = await rpc("nope/nothing", { _meta: modernMeta }, { version: "2026-07-28" });
ok(r.status === 404 && r.body.error.code === -32601, "unknown method is 404 for modern clients");

r = await rpc("tools/list", { _meta: modernMeta }, { version: "2026-07-28" });
const names = r.body.result.tools.map((t) => t.name);
ok(["search", "fetch", "list_writing", "about_author"].every((n) => names.includes(n)), `tools/list: ${names.join(", ")}`);
ok(r.body.result.tools.every((t) => t.annotations.readOnlyHint === true), "every tool is read-only");

r = await rpc("tools/call", { name: "search", arguments: { query: "MCP server design" } }, { version: "2025-06-18" });
const hits = payload(r).results;
ok(hits.length > 0, `search found ${hits.length}: ${hits.slice(0, 3).map((h) => h.id).join(", ")}`);
ok(hits.some((h) => h.id === "note:mcp-server-design"), "search ranks the MCP design note");

r = await rpc("tools/call", { name: "fetch", arguments: { id: "note:mcp-server-design" } }, { version: "2025-06-18" });
const doc = payload(r);
ok(doc.title && doc.text.length > 1000 && doc.url.includes("/field-manual/mcp-server-design/"), `fetch returns the note (${doc.text.length} chars)`);
r = await rpc("tools/call", { name: "fetch", arguments: { id: doc.url } }, { version: "2025-06-18" });
ok(payload(r).id === "note:mcp-server-design", "fetch accepts a page URL");
r = await rpc("tools/call", { name: "fetch", arguments: { id: "story:does-not-exist" } }, { version: "2025-06-18" });
ok(r.body.result.isError === true, "fetch of a missing id is a tool error");

r = await rpc("tools/call", { name: "list_writing", arguments: { type: "story", tag: "MCP" } }, { version: "2025-06-18" });
ok(payload(r).count > 0, `list_writing story+MCP: ${payload(r).count}`);
r = await rpc("tools/call", { name: "about_author", arguments: {} }, { version: "2025-06-18" });
ok(payload(r).name === "Abhishek Junnarkar", "about_author");
r = await rpc("tools/call", { name: "delete_everything", arguments: {} }, { version: "2025-06-18" });
ok(r.body.error && r.body.error.code === -32602, "unknown tool is rejected");

// Page-view counter
const hit = (path, origin = ORIGIN, ua = "Mozilla/5.0 (smoke test)") =>
  fetch(`${BASE}/hit`, { method: "POST", headers: { "Content-Type": "text/plain", Origin: origin, "User-Agent": ua }, body: JSON.stringify({ path }) });
res = await hit("/stories/");
const a = await res.json();
res = await hit("/stories/?utm=x#top");
const b = await res.json();
ok(res.status === 200 && b.page_views === a.page_views + 1 && b.site_views === a.site_views + 1, `hit counts page and site (${b.page_views}/${b.site_views})`);
ok(res.headers.get("access-control-allow-origin") === ORIGIN, "hit allows the site origin");
res = await hit("/stories/", "https://evil.example");
ok(res.status === 403, "hit rejects other origins");
res = await hit("/../etc/passwd");
ok(res.status === 400, "hit rejects bad paths");
res = await hit("/stories/", ORIGIN, "Googlebot/2.1");
ok((await res.json()).page_views === b.page_views, "bots are not counted");
res = await fetch(`${BASE}/stats?path=/stories/`);
const s = await res.json();
ok(s.page_views === b.page_views && s.mcp_tool_calls > 0, `stats reads without counting (mcp calls: ${s.mcp_tool_calls})`);

res = await fetch(`${BASE}/stats/series?days=7`);
const ser = await res.json();
ok(res.status === 200 && ser.series.length === 7 && ser.series.at(-1).site > 0 && ser.mcp_by_tool.search > 0, `stats/series gives 7 days of history (today: ${ser.series.at(-1).site} views)`);

// "Ask my work" (no model call: these checks spend no free quota)
res = await fetch(`${BASE}/ask`, { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://evil.example" }, body: JSON.stringify({ question: "What is MCP?" }) });
ok(res.status === 403, "ask refuses other origins");
res = await fetch(`${BASE}/ask`, { method: "POST", headers: { "Content-Type": "application/json", Origin: ORIGIN }, body: JSON.stringify({ question: "What is his salary?" }) });
const refused = await res.json();
ok((res.status === 200 && refused.status === "refused") || (res.status === 503 && refused.status === "off"), `ask guardrail refuses off-limits questions (${refused.status})`);
res = await fetch(`${BASE}/ask/stats`);
const as = await res.json();
ok(res.status === 200 && typeof as.daily_cap === "number", `ask/stats answers (enabled: ${as.enabled}, runs today: ${as.today && as.today.runs})`);

// Book pre-orders (no booking is written: these checks only test refusals and the public stats)
res = await fetch(`${BASE}/books/stats`);
const bs = await res.json();
ok(res.status === 200 && typeof bs.bookings === "number" && Array.isArray(bs.list) && bs.list.every((r) => !("email" in r) && !("phone" in r) && !("city" in r)), `books/stats gives progress and a public list only (bookings: ${bs.bookings})`);
res = await fetch(`${BASE}/books/reserve`, { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://evil.example" }, body: JSON.stringify({}) });
ok(res.status === 403, "books/reserve refuses other origins");
res = await fetch(`${BASE}/books/reserve`, { method: "POST", headers: { "Content-Type": "application/json", Origin: ORIGIN }, body: JSON.stringify({ name: "Test", email: "not-an-email", phone: "9876543210", delivery: "campus", items: { rewired: 1 } }) });
ok(res.status === 400 || res.status === 410, `books/reserve rejects a bad email (${res.status})`);
res = await fetch(`${BASE}/books/reservations`);
ok(res.status === 401 || res.status === 404, `books/reservations needs the admin token (${res.status})`);

console.log(failed ? `\n${failed} check(s) failed` : "\nAll checks passed");
process.exit(failed ? 1 : 0);
