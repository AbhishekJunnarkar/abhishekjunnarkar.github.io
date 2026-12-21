# Site MCP server and page-view counter

A small Cloudflare Worker that gives the portfolio site two things GitHub Pages can't run on its own:

1. **A public MCP endpoint** (`/mcp`): read-only tools (`search`, `fetch`, `list_writing`, `about_author`) over every published story and Field Manual note, so anyone can connect the site to Claude, ChatGPT, VS Code or Claude Code. Content comes from `/mcp/index.json`, which Jekyll rebuilds on every push, so new writing shows up within five minutes without redeploying the Worker.
2. **An anonymous page-view counter** (`/hit`, `/stats`, `/stats/series`): totals per page and per day, stored in Cloudflare D1. No cookies, no IP addresses, no user agents and no visitor ids are stored. Counts persist across redeploys of the site and the Worker; only deleting the D1 database resets them.

Everything runs on Cloudflare's free plan (100,000 Worker requests a day, 5 GB of D1 storage).

**Code layout.** The engine (MCP server, counter, agents, form helpers) lives in the shared core at [`../core`](../core/README.md), so other sites can reuse it. This folder holds only what is specific to this site: `src/site.config.js` (names, wording, prompts, guardrails), `src/books.js` and `src/startup.js` (this site's own endpoints) and `wrangler.jsonc`. Deploy from this folder as before; Wrangler bundles the core automatically.

## How the counter works

```
Visitor opens a page
  └─ assets/visits.js  ── POST /hit {"path": "/stories/"} ──►  Worker
                                                               ├─ ignore bots and other websites
                                                               ├─ per-IP rate limit (in memory, not stored)
                                                               └─ D1: page_views (path, day) +1
                                                                      page_totals (path) +1, ('*') +1
  ◄── {"page_views": 41, "site_views": 1280, "mcp_tool_calls": 96} ──┘
  └─ fills the numbers in the footer
```

- One count per page per browser-tab session (a `sessionStorage` flag that never leaves the browser), so refreshing does not inflate the number.
- Visitors with Do Not Track or Global Privacy Control switched on are not counted but still see the totals.
- MCP tool calls are counted the same way under `mcp:<tool>`; the arguments (what people asked) are never stored.
- The numbers shown are page views, not unique visitors. Unique visitors would need an identifier, which this design avoids on purpose.

To look at the data yourself: Cloudflare dashboard › Storage & databases › D1 › `site-stats` › Console, then for example:

```sql
SELECT path, views FROM page_totals ORDER BY views DESC LIMIT 20;
SELECT day, views FROM page_views WHERE path = '*' ORDER BY day DESC LIMIT 30;
```

## One-time setup (about 15 minutes)

You need a free Cloudflare account and Node.js 20 or later on your laptop. Never paste a Cloudflare API token into a chat; the login below happens in your browser.

1. **Create the account.** Sign up at dash.cloudflare.com (free plan). Open **Workers & Pages** once and pick your `workers.dev` subdomain, for example `abhishek`. Your Worker's address will be `https://abhishek-mcp.<subdomain>.workers.dev`.
2. **Get the code.** `git clone https://github.com/AbhishekJunnarkar/abhishekjunnarkar.github.io.git`, then `cd abhishekjunnarkar.github.io/worker` and `npm install`.
3. **Log in.** `npx wrangler login` opens your browser; approve it.
4. **Create the database.** `npx wrangler d1 create site-stats`. Copy the `database_id` it prints into `wrangler.jsonc` in place of `PASTE-DATABASE-ID-HERE` (newer Wrangler versions offer to do this for you).
5. **Create the tables.** `npm run db:migrate`
6. **Deploy.** `npm run deploy`. Wrangler prints the live address.
7. **Check it.** `BASE=https://abhishek-mcp.<subdomain>.workers.dev npm test` should end with "All checks passed".
8. **Switch it on in the site.** Set `worker_url: "https://abhishek-mcp.<subdomain>.workers.dev"` in `_config.yml` (no trailing slash) and push. The MCP page then shows the address, and the footer counters appear.

## Updating later

- New stories and notes: nothing to do. The Worker re-reads the index every five minutes.
- Changing the Worker code: `npm run deploy`. The counts stay, because they live in D1.
- Changing the database schema: add a new file to `migrations/` and run `npm run db:migrate`.

## Local development

```
npm install
npm run db:migrate:local
npx wrangler dev --var INDEX_URL:http://127.0.0.1:4000/mcp/index.json --var ALLOWED_ORIGINS:http://localhost:4000
npm test        # in another terminal
```

Serve the built site on port 4000 first (`bundle exec jekyll serve` from the repo root) so the Worker can read the local index.

## Protocol notes

- Streamable HTTP with JSON responses, no sessions, no authentication.
- Supports the stateless `2026-07-28` revision (`server/discover`, per-request `_meta`, `MCP-Protocol-Version` checks) and the earlier `initialize` handshake (`2025-03-26`, `2025-06-18`, `2025-11-25`), which most clients still use.
- Tested with the official MCP TypeScript SDK client and `test/smoke.mjs`.

## Updating the Worker (the /live/ dashboard)

`GET /stats/series?days=30` returns daily site views and MCP tool calls, tool totals and the top five pages for the [/live/](https://abhishekjunnarkar.github.io/live/) dashboard. It needs no database change. After pulling a version that adds it, redeploy from this folder:

```bash
cd worker
npx wrangler deploy
BASE=https://abhishek-mcp.realagentic.workers.dev npm test
```

Until the Worker is redeployed, /live/ shows the writing panels and says telemetry is offline. The home-page "Live" strip appears once the site passes `live_strip_min_views` in `_config.yml` (500); add `?live=1` to the home page URL to preview it.

## "Ask my work" (free tiers only)

`POST /ask` answers questions about the site with cited sources, through a small pipeline of agents in `../core/worker/ask.js` (configured in `src/site.config.js`): a rules guardrail, a keyword retriever (stories, Field Manual and `/facts.json`), a writer model, an evidence-checker model on a different model, and a rules critic that drops uncited or unsupported sentences, blocked terms and ticket ids. The `/ask/` page shows each run's trace (agent, provider, model, tokens, time, fallback), and `GET /ask/stats` feeds its telemetry panel. Question and answer text are never stored; D1 keeps per-day counts only. The tables are created automatically, so there is no migration to run.

Models: OpenRouter `:free` models first (writer and checker each get their own fallback list), then Cloudflare Workers AI's free daily allowance. When both are spent, or `ASK_DAILY_RUNS` model-backed runs have happened today, visitors see that today's free credits have peaked.

To switch it on:

1. Create a free key at openrouter.ai (Keys), and turn off "allow training on my prompts" for free models in its privacy settings.
2. From your checkout: `git stash && git checkout master && git pull && git stash pop` (keeps your local database id).
3. `cd worker && npx wrangler secret put OPENROUTER_API_KEY` and paste the key at the prompt. It never goes in a file or a chat.
4. `npx wrangler deploy`. The deploy output should list `env.AI` and the `OPENROUTER_API_KEY` secret.
5. Open the site's `/ask/` page and ask something.

Without the key it still works on Workers AI alone. Without either, `/ask` answers 503 and the page says the assistant isn't switched on yet.

## Cohort book pre-orders (/books/)

`POST /books/reserve` saves a reservation from the [/books/](https://abhishekjunnarkar.github.io/books/) page (site origin only, rate-limited, with a honeypot field). `GET /books/stats` returns public progress: the number of bookings, copies per title, and a list of who has booked shown as first name and last initial with their books (never email, phone or city). Code: `src/books.js`. Page content, prices and the FAQ: `_data/books.yml`.

Unlike the counter, this stores personal details (name, email, WhatsApp number, delivery choice and city) because they are needed to deliver the books. One row per email: booking again with the same email updates it. The table `book_reservations` is created automatically, so there is no migration to run, only a redeploy:

```bash
cd worker
npx wrangler deploy
```

To download the list as CSV when placing the bulk order, set an admin token once (pick a long random string; it never goes in a file or a chat):

```bash
npx wrangler secret put BOOKS_ADMIN_TOKEN
curl -H "Authorization: Bearer <your token>" https://abhishek-mcp.realagentic.workers.dev/books/reservations -o reservations.csv
```

Or read it straight from D1:

```bash
npx wrangler d1 execute site-stats --remote --command "SELECT ref, name, email, phone, delivery, city, items, copies FROM book_reservations ORDER BY created"
```

Optional: set `BOOKS_CLOSES_ON` (YYYY-MM-DD, India time) under `vars` in `wrangler.jsonc` to stop new bookings after that date. When the books are handed over, delete the campaign's rows:

```bash
npx wrangler d1 execute site-stats --remote --command "DELETE FROM book_reservations WHERE campaign = 'iitm-ectaio-b2'"
```

## Startup studio sign-ups (/startup/)

`POST /startup/interest` saves an "interested / co-build / back or advise" sign-up for one idea on the [/startup/](https://abhishekjunnarkar.github.io/startup/) page (site origin only, rate-limited, honeypot field). `GET /startup/stats` returns only the number of people per idea and per role. Code: `src/startup.js`. Ideas live in `_data/startups.yml`; the Worker checks idea ids against `/startup/ideas.json` on the site, so new ideas need no redeploy.

It stores name, email, optional WhatsApp number and an optional note, one row per email per idea. The table `startup_interest` is created automatically, so only a redeploy is needed:

```bash
cd worker
npx wrangler deploy
```

To download sign-ups as CSV, set a token once and fetch:

```bash
npx wrangler secret put STARTUP_ADMIN_TOKEN
curl -H "Authorization: Bearer <your token>" https://abhishek-mcp.realagentic.workers.dev/startup/leads -o startup-interest.csv
```

Or read from D1: `npx wrangler d1 execute site-stats --remote --command "SELECT * FROM startup_interest ORDER BY idea, created"`. Delete one person on request: `... --command "DELETE FROM startup_interest WHERE email = '<email>'"`.

## Registry listings and discovery

- **Official MCP Registry**: `server.json` at the repo root is the entry,
  named `io.github.AbhishekJunnarkar/field-notes`. The workflow
  `.github/workflows/publish-mcp-registry.yml` publishes it with GitHub OIDC
  (no token needed) whenever `server.json` changes on master, or by hand from
  the Actions tab. Bump `version` in `server.json` before each re-publish; the
  registry rejects a version it already has. Check the listing at
  `https://registry.modelcontextprotocol.io/v0/servers?search=AbhishekJunnarkar`.
- **Server Card** (SEP-2127): served by the site at `/mcp/server-card.json`
  and by this Worker at `GET /mcp/server-card`. `/.well-known/ai-catalog.json`
  on the site points to it. Keep name, version and description in step with
  `server.json`.
- **Directories** (as of Dec 2026): PulseMCP imports from the official
  registry (its own submissions are paused). Glama needs a free account, then
  "Add Server" with the `/mcp` URL. Smithery no longer takes submissions, and
  mcp.so listing is paid.
