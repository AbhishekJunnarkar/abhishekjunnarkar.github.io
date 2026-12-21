// Public, read-only MCP server over Streamable HTTP (JSON responses, no
// sessions). Works with stateless 2026-07-28 clients and with older clients
// that use the initialize handshake (2025-03-26 to 2025-11-25).
//
//   POST /mcp              JSON-RPC requests (single or batch).
//   GET  /mcp/server-card  MCP Server Card (SEP-2127) for registries and clients.
//
// The site's config gives the server's name, instructions, tool list and
// Server Card. Tools named search, fetch, list_writing and about_author run
// over the content index out of the box; any tool can instead bring its own
// run(args, { env, lib }) that returns plain data.

import { json, corsAny, rpcError, str, clampInt, clientKey } from "./http.js";
import { search, findDoc } from "./content.js";

export const MODERN = "2026-07-28";
export const LEGACY = ["2025-11-25", "2025-06-18", "2025-03-26"];
export const SUPPORTED = [MODERN, ...LEGACY];
const MAX_BODY = 64 * 1024;
const MAX_TEXT = 30000;

export function createMcp(mcpConfig, lib, counter) {
  const { serverInfo: SERVER_INFO, instructions: INSTRUCTIONS, tools: TOOL_CONFIG } = mcpConfig;
  // What tools/list shows: everything except the run function.
  const TOOLS = TOOL_CONFIG.map(({ run, ...def }) => def);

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
        const tool = TOOL_CONFIG.find((t) => t.name === name);
        if (!tool) return { status: 200, body: rpcError(id, -32602, `Unknown tool: ${String(name).slice(0, 60)}`) };
        const args = params.arguments && typeof params.arguments === "object" ? params.arguments : {};
        if (counter) counter.recordCount(env, ctx, `mcp:${name}`);
        try {
          return done(await callTool(tool, args, env));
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

  async function callTool(tool, args, env) {
    if (typeof tool.run === "function") return toolResult(await tool.run(args, { env, lib }));
    const builtin = CONTENT_TOOLS[tool.name];
    if (!builtin) throw new Error("Unknown tool");
    return toolResult(builtin(await lib.loadIndex(env), args));
  }

  // MCP Server Card (SEP-2127) at the reserved <streamable-http-url>/server-card
  // location. Icon src values starting with "/" are resolved against the site.
  function serverCard(request, env) {
    const cors = corsAny();
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "GET") return json({ error: "Use GET" }, 405, { ...cors, Allow: "GET, OPTIONS" });
    const origin = new URL(request.url).origin;
    const site = lib.siteUrl(env);
    const c = mcpConfig.serverCard || {};
    const card = {
      $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
      name: c.name,
      title: SERVER_INFO.title,
      description: c.description,
      version: SERVER_INFO.version,
      websiteUrl: `${site}${mcpConfig.docsPath || "/mcp/"}`,
      repository: c.repository,
      icons: (c.icons || []).map((i) => ({ ...i, src: i.src.startsWith("/") ? site + i.src : i.src })),
      remotes: [{ type: "streamable-http", url: `${origin}/mcp`, supportedProtocolVersions: SUPPORTED }],
    };
    return new Response(JSON.stringify(card, null, 2), {
      status: 200,
      headers: { "Content-Type": "application/mcp-server-card+json", "Cache-Control": "public, max-age=3600", ...cors },
    });
  }

  // GET / : a short description of the server for people who open the URL.
  function describe(request, env) {
    const url = new URL(request.url);
    return json(
      {
        name: SERVER_INFO.title,
        mcp_endpoint: `${url.origin}/mcp`,
        transport: "streamable-http",
        protocol_versions: SUPPORTED,
        auth: "none (read-only, public content)",
        docs: `${lib.siteUrl(env)}${mcpConfig.docsPath || "/mcp/"}`,
      },
      200,
      corsAny(),
    );
  }

  return { handleMcp, serverCard, describe };
}

export function toolResult(data) {
  return { content: [{ type: "text", text: JSON.stringify(data) }], structuredContent: data };
}

// Tools that work on any site's content index. A site lists the ones it wants
// in its config (with its own titles and descriptions).
export const CONTENT_TOOLS = {
  search(index, args) {
    const query = str(args.query, 300);
    if (!query) throw new Error("query is required");
    const limit = clampInt(args.limit, 1, 10, 5);
    const results = search(index, query, str(args.type, 20) || "any", limit);
    return { results };
  },

  fetch(index, args) {
    const doc = findDoc(index, str(args.id, 300));
    if (!doc) throw new Error("No document with that id. Use search or list_writing to find ids.");
    const text = doc.text.length > MAX_TEXT ? doc.text.slice(0, MAX_TEXT) + " [truncated: read the rest at the URL]" : doc.text;
    return {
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
    };
  },

  list_writing(index, args) {
    const type = str(args.type, 20) || "any";
    const series = str(args.series, 100).toLowerCase();
    const tag = str(args.tag, 60).toLowerCase();
    const items = index.documents
      .filter((d) => type === "any" || d.type === type)
      .filter((d) => !series || d.series.toLowerCase().includes(series))
      .filter((d) => !tag || d.tags.some((t) => t.toLowerCase() === tag))
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
      .map((d) => ({ id: d.id, type: d.type, title: d.title, url: d.url, date: d.date || undefined, series: d.series, tags: d.tags.length ? d.tags : undefined }));
    return { count: items.length, items };
  },

  about_author(index) {
    return {
      ...index.author,
      series: index.series.map((s) => ({ name: s.name, about: s.blurb })),
      site: index.site,
      counts: {
        stories: index.documents.filter((d) => d.type === "story").length,
        field_notes: index.documents.filter((d) => d.type === "field_note").length,
        planned_topics: index.documents.filter((d) => d.type === "topic_summary").length,
      },
    };
  },
};
