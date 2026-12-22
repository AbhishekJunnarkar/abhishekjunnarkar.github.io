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
//                 free model tiers. GET /ask/stats = telemetry.
//   POST /books/reserve  Cohort book pre-orders, reserve now and pay later
//                 (see src/books.js). GET /books/stats = public progress only.
//   POST /startup/interest  Interest and co-build sign-ups for /startup/
//                 (see src/startup.js). GET /startup/stats = counts only.
//
// The engine (MCP, counter, agents, form helpers) is the shared core in
// ../../core/worker. This site's names, wording and guardrails are in
// src/site.config.js.
//
// Content comes from <SITE_URL>/mcp/index.json, which Jekyll rebuilds on every
// push, so new stories reach the MCP tools without redeploying this Worker.
// Counts live in Cloudflare D1, so they survive redeploys of the site and Worker.

import { createSite } from "../../core/worker/index.js";
import config from "./site.config.js";

export default createSite(config);
