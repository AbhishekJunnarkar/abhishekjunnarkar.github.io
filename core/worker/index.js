// site-core: the shared Cloudflare Worker for any site in the family.
//
// A site's Worker is three lines:
//
//   import { createSite } from "<path to core>/worker/index.js";
//   import config from "./site.config.js";
//   export default createSite(config);
//
// createSite switches each feature on when its config section is present:
//
//   config.counter  (default on)  POST /hit, GET /stats, GET /stats/series
//   config.mcp                    POST /mcp, GET /mcp/server-card, GET /
//   config.ask                    POST /ask, GET /ask/stats
//   config.routes                 the site's own endpoints:
//                                 [{ path: "/x" } or { prefix: "/x/" }, handle(request, env, ctx, lib, path)]
//
// Every handler gets `lib`: shared helpers already bound to this site's config
// (siteUrl, today, corsSite, originAllowed, loadIndex, search, ...).

import { json, corsAny, str, clampInt, clientKey, rpcError, siteHelpers } from "./http.js";
import { createContentIndex, search, findDoc, tokens } from "./content.js";
import { createCounter } from "./counter.js";
import { createMcp } from "./mcp.js";
import { createAsk } from "./ask.js";

export { json, corsAny, str, clampInt, clientKey, rpcError } from "./http.js";
export { search, findDoc, tokens } from "./content.js";
export { CONTENT_TOOLS, toolResult, SUPPORTED as MCP_VERSIONS } from "./mcp.js";
export { readForm, guardStats, checkAdmin, sameSecret, csvCell, csvFile, publicName } from "./forms.js";

export function createSite(config) {
  if (!config || !config.siteUrl) throw new Error("site config needs siteUrl");
  const site = siteHelpers(config);
  const loadIndex = createContentIndex({ siteUrl: site.siteUrl, indexPath: config.indexPath });
  const lib = { config, ...site, json, corsAny, clientKey, str, clampInt, rpcError, loadIndex, search, findDoc, tokens };

  const counter = config.counter === false ? null : createCounter(lib);
  const mcp = config.mcp ? createMcp(config.mcp, lib, counter) : null;
  const ask = config.ask ? createAsk(config.ask, lib) : null;

  // Exact paths first, then prefixes, in the order given.
  const exact = new Map();
  const prefixes = [];
  if (mcp) {
    exact.set("/mcp", mcp.handleMcp);
    exact.set("/mcp/server-card", mcp.serverCard);
  }
  if (counter) {
    exact.set("/hit", counter.handleHit);
    exact.set("/stats", counter.handleStats);
    exact.set("/stats/series", counter.handleSeries);
  }
  if (ask) {
    exact.set("/ask", ask.handleAsk);
    exact.set("/ask/stats", ask.handleAskStats);
  }
  for (const r of config.routes || []) {
    const handle = (request, env, ctx, path) => r.handle(request, env, ctx, lib, path);
    if (r.path) exact.set(r.path, handle);
    else if (r.prefix) prefixes.push({ prefix: r.prefix, handle });
  }

  return {
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
      const path = url.pathname.replace(/\/+$/, "") || "/";
      try {
        const h = exact.get(path);
        if (h) return await h(request, env, ctx, path);
        const p = prefixes.find((x) => path.startsWith(x.prefix));
        if (p) return await p.handle(request, env, ctx, path);
        if (path === "/" && request.method === "GET" && mcp) return mcp.describe(request, env);
        return json({ error: "Not found" }, 404, corsAny());
      } catch (err) {
        console.error("unhandled", err && err.stack ? err.stack : String(err));
        return json({ error: "Internal error" }, 500, corsAny());
      }
    },
  };
}
