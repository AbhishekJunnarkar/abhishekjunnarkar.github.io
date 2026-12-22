// "Ask my work": a small, visible multi-agent pipeline over a site's own content.
//
//   POST /ask         { question }  ->  { status, answer, citations, trace }
//   GET  /ask/stats   Aggregate agent telemetry for a public dashboard.
//
// Agents, in order:
//   1. Guardrail (rules)       refuses off-limits questions before any model is called
//   2. Retriever (search)      finds passages in the content index and public facts
//   3. Writer (model)          answers only from those passages, citing [S1], [S2]...
//   4. Evidence checker (model) marks any sentence its cited source doesn't support
//   5. Guardrail critic (rules) drops unsupported or uncited sentences, blocked terms
//                              and blocked patterns
//
// Free tiers only: OpenRouter ":free" models first (a different model per agent),
// then Cloudflare Workers AI if OpenRouter is rate-limited or not configured.
// When both are spent, or the daily cap is reached, the visitor is told that
// today's free credits have peaked.
//
// Privacy: question and answer text are never stored. D1 keeps per-day counts only
// (runs, outcomes, calls, tokens, milliseconds per agent and model).
//
// Site config (config.ask), all optional except writerPrompt:
//   writerPrompt     system prompt for the Writer (who the site is about, tone, limits)
//   offLimits        RegExp[] of questions to refuse before any model call
//   refusal          answer given for off-limits questions
//   blockedPatterns  RegExp[]; any answer sentence matching one is dropped
//   blocklistUrl     text file of "<word count> <sha256>" lines; matching phrases are dropped
//   factsPath        public facts JSON on the site ({ facts: [{ text, dates, kind }] })
//   factsTitle       how the facts source is named in citations
//   peakMessage      shown when the free quota or daily cap is spent
//   appTitle         X-Title sent to OpenRouter
//   writerModels, checkerModels, workersAiModel, dailyRuns   defaults (env vars override)
//
// Env: OPENROUTER_API_KEY (secret), AI (Workers AI binding), DB (D1),
// ASK_DAILY_RUNS, WRITER_MODELS, CHECKER_MODELS, WORKERS_AI_MODEL, optional ASK_LIMITER.

const FACTS_TTL_MS = 10 * 60 * 1000;
const WORD_RE = /[A-Za-z0-9][A-Za-z0-9+&'.-]*[A-Za-z0-9]|[A-Za-z0-9]/g;

const DEFAULTS = {
  writerModels: "nvidia/nemotron-3.5-super-vl:free,google/gemma-4-31b-it:free,openrouter/free",
  checkerModels: "nvidia/nemotron-3.5-lightning:free,recursive/flint-v1.1:free,openrouter/free",
  workersAiModel: "@cf/meta/llama-3.1-8b-instruct",
  dailyRuns: 20,
  offLimits: [],
  refusal: "I only answer questions about the published work on this site.",
  blockedPatterns: [],
  blocklistUrl: "",
  factsPath: "/facts.json",
  factsTitle: "Public facts",
  appTitle: "Ask my work",
  peakMessage:
    "Today's free AI credits have reached their peak. This assistant runs only on free tiers, so it's resting until the quota resets tomorrow.",
};

export function createAsk(options, lib) {
  const o = { ...DEFAULTS, ...options };
  if (!o.writerPrompt) throw new Error("config.ask.writerPrompt is required");
  const PEAK_MESSAGE = o.peakMessage;

  let ready = false;
  let factsCache = null; // { at, facts }
  let blockCache = null; // { at, sizes, digests }

  async function handleAsk(request, env, ctx) {
    const cors = lib.corsSite(request, env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return lib.json({ error: "Use POST" }, 405, { ...cors, Allow: "POST, OPTIONS" });
    if (!lib.originAllowed(request, env)) return lib.json({ error: "Origin not allowed" }, 403, cors);
    if (!env.OPENROUTER_API_KEY && !env.AI) return lib.json({ status: "off", message: "The assistant isn't switched on yet." }, 503, cors);
    const limiter = env.ASK_LIMITER || env.MCP_LIMITER;
    if (limiter) {
      const { success } = await limiter.limit({ key: "ask:" + lib.clientKey(request) });
      if (!success) return lib.json({ status: "slow", message: "Too many questions in a minute. Please wait a moment." }, 429, cors);
    }
    let body;
    try {
      body = await request.json();
    } catch {
      return lib.json({ error: "Send JSON: { question }" }, 400, cors);
    }
    const question = lib.str(body && body.question, 300);
    if (question.length < 3) return lib.json({ error: "Ask a question of at least 3 characters." }, 400, cors);

    await ensureTables(env);
    const day = lib.today();
    const trace = [];
    const t0 = Date.now();
    const finish = (status, payload) => {
      ctx.waitUntil(recordRun(env, day, status, trace).catch((e) => console.error("ask stats", e && e.message)));
      return lib.json({ status, ...payload, trace, ms: Date.now() - t0 }, 200, { ...cors, "Cache-Control": "no-store" });
    };

    // Daily cap keeps the run inside the free quotas.
    const cap = parseInt(env.ASK_DAILY_RUNS || o.dailyRuns, 10);
    const row = env.DB ? await env.DB.prepare("SELECT runs FROM ask_runs WHERE day = ?1").bind(day).first() : null;
    if (row && row.runs >= cap) {
      trace.push(step("Orchestrator", "rules", "", 0, { outcome: `daily cap of ${cap} runs reached` }));
      return finish("peak", { message: PEAK_MESSAGE });
    }

    // 1. Guardrail on the question.
    let s = Date.now();
    const offLimits = o.offLimits.some((re) => re.test(question));
    trace.push(step("Guardrail", "rules", "", Date.now() - s, { outcome: offLimits ? "refused: outside the published work" : "passed" }));
    if (offLimits) return finish("refused", { answer: o.refusal, citations: [] });

    // 2. Retriever.
    s = Date.now();
    const sources = await retrieve(env, question);
    trace.push(step("Retriever", "search", "keyword search", Date.now() - s, { outcome: `${sources.length} passages`, sources: sources.map((x) => x.title) }));
    if (!sources.length) {
      return finish("none", { answer: "I couldn't find anything about that in the published writing.", citations: [] });
    }
    const context = sources.map((x, i) => `[S${i + 1}] ${x.title} (${x.url})\n${x.text}`).join("\n\n");

    // 3. Writer.
    let draft;
    try {
      draft = await llm(env, "Writer", envList(env.WRITER_MODELS, o.writerModels), [
        { role: "system", content: o.writerPrompt },
        { role: "user", content: `Sources:\n${context}\n\nQuestion: ${question}` },
      ], 320, trace);
    } catch (e) {
      if (e.peak) return finish("peak", { message: PEAK_MESSAGE });
      throw e;
    }

    // 4. Evidence checker.
    let unsupported = [];
    try {
      const verdict = await llm(env, "Evidence checker", envList(env.CHECKER_MODELS, o.checkerModels), [
        {
          role: "system",
          content:
            "You are an evidence checker. For each sentence of the answer, decide whether the source it cites clearly states it. " +
            'Reply with JSON only: {"unsupported": ["exact sentence", ...]}. Use an empty list when every sentence is supported.',
        },
        { role: "user", content: `Sources:\n${context}\n\nAnswer:\n${draft}` },
      ], 300, trace);
      unsupported = parseUnsupported(verdict);
      trace[trace.length - 1].outcome = unsupported.length ? `${unsupported.length} unsupported` : "all supported";
    } catch (e) {
      // The checker is best effort; the critic still enforces citations.
      const last = trace[trace.length - 1];
      if (last && last.agent === "Evidence checker") last.outcome = "skipped: free quota spent";
      else trace.push(step("Evidence checker", "skipped", "", 0, { outcome: "skipped: error" }));
    }

    // 5. Guardrail critic.
    s = Date.now();
    const { answer, dropped, cited } = await critique(draft, unsupported, sources.length);
    trace.push(step("Guardrail critic", "rules", "", Date.now() - s, { outcome: dropped ? `removed ${dropped} sentence${dropped > 1 ? "s" : ""}` : "passed" }));
    if (!answer) {
      return finish("none", { answer: "I couldn't give an answer I can back with a source, so I'd rather not guess. Try asking it another way.", citations: [] });
    }
    const citations = cited.map((n) => ({ n, title: sources[n - 1].title, url: sources[n - 1].url }));
    return finish("ok", { answer, citations });
  }

  async function handleAskStats(request, env) {
    const cors = lib.corsAny();
    if (!env.DB) return lib.json({ error: "Not configured" }, 503, cors);
    await ensureTables(env);
    const days = lib.clampInt(new URL(request.url).searchParams.get("days"), 1, 90, 30);
    const since = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);
    const [runs, calls] = await Promise.all([
      env.DB.prepare("SELECT day, runs, answered, refused, none, peak FROM ask_runs WHERE day >= ?1 ORDER BY day").bind(since).all(),
      env.DB.prepare(
        "SELECT agent, provider, model, SUM(calls) calls, SUM(tokens_in) tokens_in, SUM(tokens_out) tokens_out, SUM(ms) ms, SUM(fallbacks) fallbacks, SUM(errors) errors FROM ask_calls WHERE day >= ?1 GROUP BY agent, provider, model ORDER BY calls DESC",
      ).bind(since).all(),
    ]);
    const today = lib.today();
    const t = (runs.results || []).find((r) => r.day === today) || {};
    return lib.json(
      {
        days,
        daily_cap: parseInt(env.ASK_DAILY_RUNS || o.dailyRuns, 10),
        today: { runs: t.runs || 0, answered: t.answered || 0 },
        series: runs.results || [],
        agents: calls.results || [],
        enabled: !!(env.OPENROUTER_API_KEY || env.AI),
      },
      200,
      { ...cors, "Cache-Control": "public, max-age=60" },
    );
  }

  // ───────────────────────── Agents' helpers ─────────────────────────

  async function llm(env, agent, models, messages, maxTokens, trace) {
    const s = Date.now();
    let fallback = false;
    if (env.OPENROUTER_API_KEY) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": env.SITE_URL || lib.config.siteUrl,
            "X-Title": o.appTitle,
          },
          body: JSON.stringify({ models: models.slice(0, 3), messages, max_tokens: maxTokens, temperature: 0.2 }),
        });
        if (res.ok) {
          const data = await res.json();
          const text = data?.choices?.[0]?.message?.content;
          if (typeof text === "string" && text.trim()) {
            trace.push(
              step(agent, "OpenRouter", data.model || models[0], Date.now() - s, {
                tokens_in: data?.usage?.prompt_tokens || 0,
                tokens_out: data?.usage?.completion_tokens || 0,
              }),
            );
            return text.trim();
          }
        }
        fallback = true;
        console.warn("openrouter", res.status);
      } catch (e) {
        fallback = true;
        console.warn("openrouter error", e && e.message);
      }
    }
    if (env.AI) {
      const model = env.WORKERS_AI_MODEL || o.workersAiModel;
      try {
        const out = await env.AI.run(model, { messages, max_tokens: maxTokens, temperature: 0.2 });
        const text = typeof out === "string" ? out : out?.response;
        if (typeof text === "string" && text.trim()) {
          trace.push(
            step(agent, "Workers AI", model, Date.now() - s, {
              tokens_in: out?.usage?.prompt_tokens || 0,
              tokens_out: out?.usage?.completion_tokens || 0,
              fallback: !!env.OPENROUTER_API_KEY,
            }),
          );
          return text.trim();
        }
      } catch (e) {
        console.warn("workers ai error", e && e.message);
      }
    }
    trace.push(step(agent, "none", "", Date.now() - s, { fallback, outcome: "free quota spent", error: true }));
    const err = new Error("No free model available");
    err.peak = true;
    throw err;
  }

  async function critique(draft, unsupported, nSources) {
    const norm = (x) => x.toLowerCase().replace(/\[s\d+\]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
    const bad = unsupported.map(norm).filter(Boolean);
    const sentences = String(draft).replace(/\s+/g, " ").trim().split(/(?<=[.!?](?:\s*\[S\d+\])*)\s+(?=[A-Z"'(\u2018\u201C])/);
    const block = await loadBlocklist();
    const kept = [];
    const cited = new Set();
    let dropped = 0;
    for (const raw of sentences) {
      const sent = raw.trim();
      if (!sent) continue;
      const refs = [...sent.matchAll(/\[S(\d+)\]/g)].map((m) => parseInt(m[1], 10)).filter((n) => n >= 1 && n <= nSources);
      const n = norm(sent);
      const isBad = bad.some((b) => b && (n.includes(b) || b.includes(n)));
      const hasBlocked = o.blockedPatterns.some((re) => re.test(sent)) || (await containsBlocked(sent, block));
      if (!refs.length || isBad || hasBlocked) {
        dropped++;
        continue;
      }
      refs.forEach((r) => cited.add(r));
      kept.push(sent);
    }
    return { answer: kept.join(" "), dropped, cited: [...cited].sort((a, b) => a - b) };
  }

  async function loadBlocklist() {
    if (blockCache && Date.now() - blockCache.at < FACTS_TTL_MS) return blockCache;
    if (!o.blocklistUrl) return (blockCache = { at: Date.now(), sizes: [], digests: new Set() });
    try {
      const res = await fetch(o.blocklistUrl, { cf: { cacheTtl: 600, cacheEverything: true } });
      const lines = res.ok ? (await res.text()).split("\n") : [];
      const digests = new Set();
      const sizes = new Set();
      for (const line of lines) {
        const t = line.trim();
        if (!t || t.startsWith("#")) continue;
        const [n, d] = t.split(/\s+/);
        if (d) {
          sizes.add(parseInt(n, 10));
          digests.add(d);
        }
      }
      blockCache = { at: Date.now(), sizes: [...sizes], digests };
    } catch {
      blockCache = blockCache || { at: Date.now(), sizes: [], digests: new Set() };
    }
    return blockCache;
  }

  // ───────────────────────── Retrieval ─────────────────────────

  async function retrieve(env, question) {
    const out = [];
    const index = await lib.loadIndex(env);
    const hits = lib.search(index, question, "any", 6).filter((h) => h.type !== "topic_summary").slice(0, 4);
    const q = lib.tokens(question);
    for (const h of hits) {
      const d = lib.findDoc(index, h.id);
      if (!d) continue;
      out.push({ title: d.title, url: d.url, text: passage(d.text || d.description, q, 1100) });
    }
    const facts = await loadFacts(env);
    const scored = facts
      .map((f) => ({ f, s: q.reduce((acc, t) => acc + (f._tok.includes(t) ? 1 : 0), 0) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 3);
    if (scored.length) {
      out.push({
        title: o.factsTitle,
        url: `${lib.siteUrl(env)}${o.factsPath}`,
        text: scored.map((x) => `- ${x.f.text}${x.f.dates ? ` (${x.f.dates})` : ""}`).join("\n"),
      });
    }
    return out;
  }

  async function loadFacts(env) {
    if (factsCache && Date.now() - factsCache.at < FACTS_TTL_MS) return factsCache.facts;
    if (!o.factsPath) return [];
    try {
      const res = await fetch(`${lib.siteUrl(env)}${o.factsPath}`, { cf: { cacheTtl: 300, cacheEverything: true } });
      const data = res.ok ? await res.json() : { facts: [] };
      const facts = (data.facts || []).map((f) => ({ text: String(f.text || ""), dates: String(f.dates || ""), _tok: lib.tokens(`${f.text} ${f.kind || ""}`) }));
      factsCache = { at: Date.now(), facts };
    } catch {
      factsCache = factsCache || { at: Date.now(), facts: [] };
    }
    return factsCache.facts;
  }

  // ───────────────────────── Telemetry (counts only) ─────────────────────────

  async function ensureTables(env) {
    if (ready || !env.DB) return;
    await env.DB.batch([
      env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS ask_runs (day TEXT PRIMARY KEY, runs INTEGER NOT NULL DEFAULT 0, answered INTEGER NOT NULL DEFAULT 0, refused INTEGER NOT NULL DEFAULT 0, none INTEGER NOT NULL DEFAULT 0, peak INTEGER NOT NULL DEFAULT 0)",
      ),
      env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS ask_calls (day TEXT NOT NULL, agent TEXT NOT NULL, provider TEXT NOT NULL, model TEXT NOT NULL, calls INTEGER NOT NULL DEFAULT 0, tokens_in INTEGER NOT NULL DEFAULT 0, tokens_out INTEGER NOT NULL DEFAULT 0, ms INTEGER NOT NULL DEFAULT 0, fallbacks INTEGER NOT NULL DEFAULT 0, errors INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, agent, provider, model))",
      ),
    ]);
    ready = true;
  }

  return { handleAsk, handleAskStats };
}

function step(agent, provider, model, ms, extra = {}) {
  return { agent, provider, model, ms, tokens_in: 0, tokens_out: 0, fallback: false, ...extra };
}

function envList(v, dflt) {
  return String(v || dflt).split(",").map((x) => x.trim()).filter(Boolean);
}

function parseUnsupported(text) {
  const m = String(text).match(/\{[\s\S]*\}/);
  if (!m) return [];
  try {
    const v = JSON.parse(m[0]);
    return Array.isArray(v.unsupported) ? v.unsupported.map(String).filter((x) => x.length > 8).slice(0, 10) : [];
  } catch {
    return [];
  }
}

async function containsBlocked(text, block) {
  if (!block.digests.size) return false;
  const words = String(text).replace(/\[S\d+\]/g, " ").match(WORD_RE) || [];
  for (const n of block.sizes) {
    for (let k = 0; k + n <= words.length; k++) {
      if (block.digests.has(await sha256(words.slice(k, k + n).join(" ")))) return true;
    }
  }
  return false;
}

async function sha256(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function passage(text, q, max) {
  const t = String(text);
  if (t.length <= max) return t;
  const lower = t.toLowerCase();
  // Pick the window with the most query-term hits.
  let best = 0;
  let bestScore = -1;
  for (let i = 0; i < t.length; i += 250) {
    const w = lower.slice(i, i + max);
    const sc = q.reduce((acc, term) => acc + (w.includes(term) ? 1 : 0), 0);
    if (sc > bestScore) {
      bestScore = sc;
      best = i;
    }
  }
  return (best ? "…" : "") + t.slice(best, best + max).trim() + (best + max < t.length ? "…" : "");
}

async function recordRun(env, day, status, trace) {
  if (!env.DB) return;
  const col = { ok: "answered", refused: "refused", none: "none", peak: "peak" }[status] || "none";
  const counted = trace.some((t) => t.provider === "OpenRouter" || t.provider === "Workers AI" || t.provider === "none");
  const stmts = [
    env.DB.prepare(
      `INSERT INTO ask_runs (day, runs, ${col}) VALUES (?1, ?2, 1) ON CONFLICT (day) DO UPDATE SET runs = runs + ?2, ${col} = ${col} + 1`,
    ).bind(day, counted ? 1 : 0),
  ];
  for (const t of trace) {
    stmts.push(
      env.DB.prepare(
        "INSERT INTO ask_calls (day, agent, provider, model, calls, tokens_in, tokens_out, ms, fallbacks, errors) VALUES (?1, ?2, ?3, ?4, 1, ?5, ?6, ?7, ?8, ?9) " +
          "ON CONFLICT (day, agent, provider, model) DO UPDATE SET calls = calls + 1, tokens_in = tokens_in + ?5, tokens_out = tokens_out + ?6, ms = ms + ?7, fallbacks = fallbacks + ?8, errors = errors + ?9",
      ).bind(day, t.agent, t.provider, t.model || "", t.tokens_in || 0, t.tokens_out || 0, t.ms || 0, t.fallback ? 1 : 0, t.error ? 1 : 0),
    );
  }
  await env.DB.batch(stmts);
}
