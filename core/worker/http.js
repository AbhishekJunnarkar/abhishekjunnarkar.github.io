// Small HTTP helpers every feature uses: JSON responses, CORS, origin checks,
// input clean-up and the site's local date. No site-specific values live here;
// the site URL and time zone come from the site's config (see createSite).

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...headers } });
}

export function rpcError(id, code, message, data) {
  const error = { code, message };
  if (data !== undefined) error.data = data;
  return { jsonrpc: "2.0", id: id === undefined ? null : id, error };
}

export function str(v, max) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function clampInt(v, min, max, dflt) {
  const n = Number.isInteger(v) ? v : parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
}

// The rate-limit key is the caller's IP. It is used in memory by Cloudflare's
// limiter only and never written to the database.
export function clientKey(request) {
  return request.headers.get("CF-Connecting-IP") || "unknown";
}

// Open CORS for public, read-only endpoints (MCP, stats).
export function corsAny() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id, Authorization",
    "Access-Control-Max-Age": "86400",
  };
}

// Builds the helpers that depend on the site's config: its URL, the origins
// allowed to write (count, book, sign up) and its local date.
export function siteHelpers(config) {
  const fallbackUrl = config.siteUrl;
  const timeZone = config.timeZone || "UTC";

  function siteUrl(env) {
    return (env.SITE_URL || fallbackUrl).replace(/\/+$/, "");
  }

  function allowedOrigins(env) {
    return (env.ALLOWED_ORIGINS || siteUrl(env)).split(",").map((s) => s.trim().replace(/\/+$/, "")).filter(Boolean);
  }

  function originAllowed(request, env) {
    const origin = request.headers.get("Origin");
    return !!origin && allowedOrigins(env).includes(origin);
  }

  // CORS for endpoints only the site itself may call.
  function corsSite(request, env) {
    const origin = request.headers.get("Origin");
    const h = { "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" };
    if (origin && allowedOrigins(env).includes(origin)) h["Access-Control-Allow-Origin"] = origin;
    return h;
  }

  // YYYY-MM-DD in the site's time zone, used for daily counts.
  function today() {
    return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  }

  return { siteUrl, allowedOrigins, originAllowed, corsSite, today };
}
