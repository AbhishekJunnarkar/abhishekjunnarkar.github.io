// Unit tests for the shared core. No Cloudflare account or wrangler needed:
//   cd core && npm test        (or: node --test core/test/*.test.mjs from the repo root)
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSite, csvCell, publicName } from "../worker/index.js";

const SITE = "https://example.test";
const INDEX = {
  site: { url: SITE },
  author: { name: "Test Author" },
  series: [{ name: "Notes", blurb: "Short notes" }],
  documents: [
    { id: "story:hello", type: "story", title: "Hello MCP", url: `${SITE}/stories/hello/`, date: "2026-01-02", series: "Notes", tags: ["MCP"], text: "How to design an MCP server for a small site." },
    { id: "story:rag", type: "story", title: "RAG basics", url: `${SITE}/stories/rag/`, date: "2026-01-03", series: "Notes", tags: ["RAG"], text: "Retrieval first, then generation." },
  ],
};
// The core reads the content index over HTTP; serve it from memory.
globalThis.fetch = async (url) => (String(url).endsWith("/mcp/index.json") ? new Response(JSON.stringify(INDEX)) : new Response("", { status: 404 }));

const tool = (name) => ({ name, title: name, description: name, inputSchema: { type: "object" }, annotations: { readOnlyHint: true } });
const config = {
  siteUrl: SITE,
  timeZone: "UTC",
  counter: false,
  mcp: {
    serverInfo: { name: "test-site", title: "Test site", version: "0.0.1" },
    instructions: "Test",
    serverCard: { name: "io.example/test", description: "Test", icons: [{ src: "/logo.png", mimeType: "image/png" }] },
    tools: [tool("search"), tool("fetch"), tool("list_writing"), tool("about_author"), { ...tool("echo"), run: (args) => ({ echoed: args.text }) }],
  },
  routes: [{ path: "/ping", handle: (req, env, ctx, lib) => lib.json({ pong: true, site: lib.siteUrl(env) }) }],
};
const worker = createSite(config);
const env = {};
const ctx = { waitUntil() {} };
const call = async (method, params = {}) => {
  const res = await worker.fetch(new Request("https://w.test/mcp", { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) }), env, ctx);
  return res.json();
};
const data = (r) => JSON.parse(r.result.content[0].text);

test("tools/list hides run functions", async () => {
  const r = await call("tools/list");
  assert.deepEqual(r.result.tools.map((t) => t.name), ["search", "fetch", "list_writing", "about_author", "echo"]);
  assert.ok(r.result.tools.every((t) => !("run" in t)));
});

test("built-in content tools work on the index", async () => {
  assert.equal(data(await call("tools/call", { name: "search", arguments: { query: "MCP server" } })).results[0].id, "story:hello");
  assert.equal(data(await call("tools/call", { name: "fetch", arguments: { id: `${SITE}/stories/rag/` } })).id, "story:rag");
  assert.equal(data(await call("tools/call", { name: "list_writing", arguments: { tag: "rag" } })).count, 1);
  assert.equal(data(await call("tools/call", { name: "about_author" })).name, "Test Author");
});

test("a site's own tool runs", async () => {
  assert.deepEqual(data(await call("tools/call", { name: "echo", arguments: { text: "hi" } })), { echoed: "hi" });
});

test("server card resolves icon paths against the site", async () => {
  const res = await worker.fetch(new Request("https://w.test/mcp/server-card"), env, ctx);
  const card = await res.json();
  assert.equal(card.icons[0].src, `${SITE}/logo.png`);
  assert.equal(card.remotes[0].url, "https://w.test/mcp");
});

test("site routes and switched-off features", async () => {
  assert.deepEqual(await (await worker.fetch(new Request("https://w.test/ping"), env, ctx)).json(), { pong: true, site: SITE });
  assert.equal((await worker.fetch(new Request("https://w.test/hit", { method: "POST" }), env, ctx)).status, 404); // counter: false
  assert.equal((await worker.fetch(new Request("https://w.test/ask", { method: "POST" }), env, ctx)).status, 404); // no ask config
});

test("form helpers", () => {
  assert.equal(csvCell("=SUM(A1)"), "'=SUM(A1)");
  assert.equal(csvCell('a,"b"'), '"a,""b"""');
  assert.equal(publicName("asha k rao"), "asha R.");
});
