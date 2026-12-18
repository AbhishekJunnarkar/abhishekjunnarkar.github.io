---
title: "MCP Server Deployment on Cloudflare: What Broke Between “It Works” and Live?"
subtitle: "Nine things that went wrong putting an MCP endpoint and a privacy-first counter on my site, and the FAQ I wish I’d had."
date: 2026-12-18
minutes: 8
series: builders-notebook
tags: ["MCP", "Cloudflare Workers", "Deployment", "FAQ"]
description: "The real deployment journey of an MCP endpoint and a cookie-free page-view counter on Cloudflare Workers and D1 for a static GitHub Pages site: every error, its fix, and an FAQ."
full_text: true
hook: >-
  The code was finished on day one. A dependency-free Cloudflare Worker that lets AI assistants search my writing, plus a page-view counter that tracks nobody, both passing their tests locally. Getting them live took nine separate failures, and not one of them was a bug in the code. So where did they come from?
questions:
  - "Why would a tool crash before it even asks you to log in?"
  - "How can a database be created successfully and still be ‘invalid’?"
  - "Why did a redeploy that reported success change nothing at all?"
burning: "What’s the one habit that would have prevented almost every one of the nine failures?"
climax: >-
  **Check the state before you trust the step.** Print the Node version, read back the config value, confirm the branch, look at the diff size, load the live URL. Every one of the nine failures would have shown up in a ten-second check, before it showed up as an error. Deployment is mostly about knowing what is true right now, and it’s cheaper to look than to assume.
plot: >-
  This is the journey in the order it happened, with the error you’d see, what caused it and the fix. If you’re putting anything on Cloudflare Workers from a laptop, most of these will find you too. The FAQ at the end collects the questions I actually asked along the way.
---

## What was being shipped

Two things, sharing one small Cloudflare Worker in front of a static GitHub Pages site. The first is a public [MCP endpoint](/mcp/) with four read-only tools, so assistants like Claude and ChatGPT can search and cite my stories. The second is a page-view counter in Cloudflare D1 that stores no cookies, IP addresses or user agents. The designs are written up separately as breakdowns: the [MCP endpoint](/stories/design-an-mcp-endpoint-for-a-website/) and the [live counter](/stories/design-a-live-page-view-counter/). This story is about the part design documents skip: getting it live.

## The nine failures, in order

**1. The pull request no longer merged.** While the Worker was being built, the site had a redesign and a large story import. Four shared files now conflicted. Fix: merge master into the branch and resolve each file by hand. Lesson: long-lived branches on a busy repo pay interest daily.

**2. A one-line edit made a 37 MB page.** A scripted edit to the About section took a text slice backwards and replaced an empty string across the whole page. The home page went from 519 lines to about 313,600. It was restored within minutes in the next pull request. Lesson: check file size and diff stats before pushing any scripted change.

**3. The deploy tool crashed before login.** `npx wrangler login` failed with `Cannot read properties of undefined (reading 'bind')` deep inside a decompression module. Cause: Node 23.7. The zstd support that Wrangler’s HTTP client expects only arrived in Node 23.8 and 22.15. Fix: a current LTS release of Node.

**4. Installing Node turned into compiling half the internet.** `brew install node@22` started building Python and CMake from source, because the machine’s Command Line Tools were out of date. Fix: install Node with nvm, which downloads a prebuilt binary, so nothing compiles.

**5. The login page timed out.** `wrangler login` opens a browser tab and waits only a few minutes for you to click Allow. I wasn’t looking. Fix: run it again and be at the browser.

**6. A database that existed was “invalid”.** `npm run db:migrate` failed with `Invalid uuid [code: 7400]` against a URL containing `PASTE-DATABASE-ID-HERE`. Creating the database had worked, but its id never made it into `wrangler.jsonc`. Fix: copy the id from `npx wrangler d1 list` into the config.

**7. The fix for the fix had a placeholder in it.** The helper command I was given to patch the config still contained `YOUR-ID`, and it was pasted literally. Same error. Lesson: instructions should be copy-paste with real values filled in, or they create the error they’re meant to fix.

**8. Search failed after a clean deploy.** Eleven protocol checks passed, then search returned `Could not load the site index (HTTP 404)`. The Worker reads its content from a JSON index the site generates, and the site change that creates it hadn’t merged yet. It’s a chicken-and-egg order: deploy the Worker, merge the site change, wait for GitHub Pages and about five minutes of edge caching, then test again.

**9. A successful redeploy changed nothing.** The live dashboard needed a new `/stats/series` route. Wrangler reported a clean deploy, yet the route still returned 404. The laptop’s checkout was still on the old feature branch, so the old code had been deployed again, perfectly. Fix: `git checkout master && git pull`, then deploy. The route answered straight away.

## The pattern

Look at the list again. None of the nine was a logic bug. Each was a wrong assumption about state: which Node version was installed, what was in the config file, which branch was checked out, whether the site half was live yet, how big the edited file had become. The code was right every time. The environment around it wasn’t what anyone thought it was.

## FAQ

<details class="fm-q"><summary>Why put an MCP server on a personal site at all?</summary><div><p>So AI assistants can read and cite my writing directly, with links back to the source, instead of guessing from whatever they were trained on.</p></div></details>
<details class="fm-q"><summary>Why not host it on GitHub Pages?</summary><div><p>Pages only serves static files. MCP needs code to run on every request, so a small Worker sits beside the site and reads the content the site publishes.</p></div></details>
<details class="fm-q"><summary>Does the counter track visitors?</summary><div><p>No. It stores no cookies, IP addresses or user agents, ignores bots and respects Do Not Track and Global Privacy Control. That’s why it says page views, never visitors: counting unique people means identifying them.</p></div></details>
<details class="fm-q"><summary>Will redeploying reset the count?</summary><div><p>No. The counts live in D1, which is separate from the Worker code. You can redeploy the Worker or the site as often as you like.</p></div></details>
<details class="fm-q"><summary>What does it cost?</summary><div><p>Nothing at personal-site traffic. Cloudflare’s free tier allows 100,000 Worker requests a day, and D1’s free write limit puts the counter’s ceiling at roughly 12,000 to 25,000 page views a day.</p></div></details>
<details class="fm-q"><summary>Do I need to paste an API token anywhere?</summary><div><p>No. <code>wrangler login</code> signs you in through your browser. Never paste tokens into a chat or a file you commit.</p></div></details>
<details class="fm-q"><summary>“wrangler login” crashes with a ‘bind’ or zstd error?</summary><div><p>Your Node is between 23.0 and 23.7. Install a current LTS release, ideally with nvm.</p></div></details>
<details class="fm-q"><summary>“Invalid uuid [code: 7400]” when migrating the database?</summary><div><p>The database id in <code>wrangler.jsonc</code> is still a placeholder. Run <code>npx wrangler d1 list</code> and paste the real id in.</p></div></details>
<details class="fm-q"><summary>Search fails with “Could not load the site index (HTTP 404)”?</summary><div><p>The site half isn’t live yet. Merge it, wait for the GitHub Pages build to finish, give the edge about five minutes, then test again.</p></div></details>
<details class="fm-q"><summary>I redeployed but nothing changed?</summary><div><p>Check which branch you deployed from with <code>git branch --show-current</code>. Deploying an old branch succeeds, and does nothing new.</p></div></details>
<details class="fm-q"><summary>I deployed but can’t see the counter?</summary><div><p>Hard refresh, open <code>&lt;worker address&gt;/stats</code> to check it answers, and remember that a browser with Do Not Track on isn’t counted.</p></div></details>
<details class="fm-q"><summary>How do I test the MCP endpoint?</summary><div><p>Run the smoke test with <code>BASE=&lt;worker address&gt; npm test</code>, then add <code>&lt;worker address&gt;/mcp</code> as a custom connector in Claude and ask it to search the site.</p></div></details>
