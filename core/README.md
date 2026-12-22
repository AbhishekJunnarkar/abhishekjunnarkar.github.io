# site-core

The shared engine behind this site's Cloudflare Worker. It holds everything that
isn't about one particular site, so a second site (or a tenth) can reuse it:

| Piece | File | What it gives a site |
|---|---|---|
| Router | `worker/index.js` | `createSite(config)` turns a config into a Worker |
| MCP server | `worker/mcp.js` | `POST /mcp`, `GET /mcp/server-card`, `GET /`; built-in `search`, `fetch`, `list_writing`, `about_author` tools, plus any tool you add |
| Content index | `worker/content.js` | reads the site's `/mcp/index.json`, keyword search, find by id or URL |
| Page-view counter | `worker/counter.js` | `POST /hit`, `GET /stats`, `GET /stats/series` on D1; no cookies, IPs or user agents stored |
| Agents ("ask") | `worker/ask.js` | `POST /ask`, `GET /ask/stats`: guardrail, retriever, writer, evidence checker, critic, on free model tiers |
| Form helpers | `worker/forms.js` | origin check, rate limit, honeypot-ready JSON parsing, admin CSV export, safe CSV, public names |
| HTTP helpers | `worker/http.js` | JSON and CORS responses, input clean-up, local date |

No names, wording, prompts or URLs of any site live in `core/`. Those go in the
site's own `site.config.js`.

## Why a folder, not a separate repo or npm package

One folder in this repo is the simplest thing that works today: one place to
edit, one pull request per change, no publishing step, and `wrangler deploy`
bundles it automatically. It's already shaped like a package (`package.json`,
no imports outside `core/`), so when a second site lives in its own repo you
can move `core/` into its own private repo and change one import line per site.
Nothing else needs to change.

## How a site plugs in

A site's Worker folder needs three files.

**`src/index.js`**

```js
import { createSite } from "../../core/worker/index.js";
import config from "./site.config.js";
export default createSite(config);
```

**`src/site.config.js`**: everything that makes the site itself.

```js
export default {
  siteUrl: "https://example.com",      // fallback when the SITE_URL var is unset
  timeZone: "Asia/Kolkata",            // when daily counts roll over

  counter: true,                        // page-view counter (set false to switch off)

  mcp: {                                // leave out for no MCP server
    serverInfo: { name: "example-site", title: "Example: products and notes", version: "1.0.0" },
    instructions: "Read-only access to Example's public pages. Use search, then fetch.",
    serverCard: { name: "io.github.example/site", description: "Search Example's pages.", icons: [{ src: "/logo.png", mimeType: "image/png" }] },
    tools: [
      { name: "search", title: "Search", description: "…", inputSchema: { /* … */ }, annotations: { readOnlyHint: true } },
      { name: "fetch",  title: "Read one page", description: "…", inputSchema: { /* … */ } },
      // Your own tool: return plain data, the core wraps it for MCP.
      { name: "list_products", title: "List products", description: "…", inputSchema: { type: "object" },
        run: async (args, { env, lib }) => ({ products: (await lib.loadIndex(env)).documents.filter((d) => d.type === "product") }) },
    ],
  },

  ask: {                                // leave out for no agents
    writerPrompt: "You answer questions about Example's products, using ONLY the numbered sources. …",
    offLimits: [/\b(passwords?|api keys?)\b/i],
    refusal: "I only answer questions about Example's published pages.",
  },

  routes: [                             // the site's own endpoints
    { prefix: "/waitlist/", handle: handleWaitlist },
  ],
};
```

**`wrangler.jsonc`**: the site's own Worker name, D1 database, vars and secrets.
Give each site its own Worker and its own D1 database so traffic, sign-ups and
analytics never mix. Copy `worker/migrations/0001_page_views.sql` if the
counter is on.

The static site publishes `/mcp/index.json` in this shape (any generator works):

```json
{ "site": {}, "author": {}, "series": [{ "name": "", "blurb": "" }],
  "documents": [{ "id": "page:slug", "type": "page", "title": "", "url": "", "date": "", "tags": [], "text": "" }] }
```

## Writing a site endpoint (a form, say)

```js
import { readForm, guardStats, checkAdmin, csvFile } from "../../core/worker/index.js";

export async function handleWaitlist(request, env, ctx, lib, path) {
  if (path !== "/waitlist/join") return lib.json({ error: "Not found" }, 404, lib.corsAny());
  const form = await readForm(request, env, lib, { key: "waitlist", offMessage: "Sign-ups aren't open yet." });
  if (form.response) return form.response;          // preflight, wrong method, other origin, rate limit, bad JSON
  const { body, cors } = form;
  if (lib.str(body.website, 200)) return lib.json({ ok: true }, 200, cors); // honeypot
  // validate, then write to env.DB …
  return lib.json({ ok: true }, 200, cors);
}
```

`src/books.js` and `src/startup.js` in `worker/` are full working examples.

## Rules for changing the core

1. Nothing site-specific: if a value differs between sites, it's a config option.
2. Every change must keep existing sites working. Run both checks:
   - `cd core && npm test` (unit tests, no Cloudflare needed)
   - `cd worker && npm test` against a running Worker (see `worker/README.md`)
3. A fix here reaches every site at its next `npx wrangler deploy`.

## Not in the core yet

The browser-side widgets (`assets/listen.js` and `listen.css` for the Listen
button, `assets/visits.js` for the counter display) are still served by the
site from `assets/`. GitHub Pages can't serve files from outside the site
folder, so moving them needs a small copy step. That comes with the second site.
