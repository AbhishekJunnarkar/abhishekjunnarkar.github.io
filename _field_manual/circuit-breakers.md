---
title: "Circuit breakers and graceful degradation"
subtitle: "Why a new kind of caller, the AI agent, makes this old pattern matter again"
description: "How circuit breakers work, how to tune them, and why they sit next to rate limits in front of a platform that AI clients call millions of times a day."
shelf: field-manual
mode: practice
updated: 2026-12-17
related_stories: [mcp-architecture-decisions, task-decomposition-reliable-agentic-systems]
---

## Concept {#concept}

A circuit breaker wraps calls to a dependency and watches how they go. When too many calls fail, it stops sending them for a while and fails fast instead. That does two jobs at once: it stops the caller from tying up threads, connections and users on a dependency that can't answer, and it gives the struggling dependency room to recover instead of being hammered by retries.

It has three states:

- **Closed.** Calls pass through. Failures are counted over a rolling window.
- **Open.** The failure rate crossed the threshold, so calls are rejected at once with a clear error or a fallback. Nothing reaches the dependency.
- **Half-open.** After a cool-down, a small number of probe calls are let through. If they succeed, the breaker closes. If one fails, it opens again.

The settings that matter are what counts as a failure (timeouts, 5xx and 429 responses, not a caller's own bad request), the failure threshold and the minimum number of calls before it applies, the length of the window, the cool-down, and how many probes to allow.

A breaker never works alone. It sits with **timeouts** (so a slow call becomes a counted failure), **retries with backoff and jitter** (for genuinely transient errors), **bulkheads** (so one dependency can't use up every worker) and **rate limits** (so you never send more than the dependency agreed to take).

## Diagram {#diagram}

<figure class="fm-figure" role="group" aria-labelledby="cb-cap">
<svg viewBox="0 0 720 350" role="img" aria-label="Circuit breaker states Closed, Open and Half-open, and where the breaker sits between AI clients and the platform API">
<defs><marker id="cb-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#4A78B0"/></marker></defs>
<text x="20" y="24" font-size="11" font-weight="600" letter-spacing="1.6" fill="#4A78B0">STATES</text>
<path d="M600 72 C600 32, 360 32, 360 68" fill="none" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#cb-ar)"/>
<text x="480" y="30" text-anchor="middle" font-size="11.5" fill="#4D5B77">a probe fails: open again</text>
<rect x="20" y="72" width="150" height="64" rx="18" fill="#fff" stroke="#CED5E0"/>
<text x="95" y="100" text-anchor="middle" font-size="17" font-weight="600" fill="#0F1B31">Closed</text>
<text x="95" y="120" text-anchor="middle" font-size="11.5" fill="#59627E">calls pass, failures counted</text>
<rect x="285" y="72" width="150" height="64" rx="18" fill="#0F1B31"/>
<text x="360" y="100" text-anchor="middle" font-size="17" font-weight="600" fill="#fff">Open</text>
<text x="360" y="120" text-anchor="middle" font-size="11.5" fill="#CED5E0">calls fail fast</text>
<rect x="550" y="72" width="150" height="64" rx="18" fill="#fff" stroke="#4A78B0" stroke-dasharray="5 4"/>
<text x="625" y="100" text-anchor="middle" font-size="17" font-weight="600" fill="#0F1B31">Half-open</text>
<text x="625" y="120" text-anchor="middle" font-size="11.5" fill="#59627E">a few probe calls</text>
<line x1="170" y1="112" x2="282" y2="112" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#cb-ar)"/>
<text x="227" y="92" text-anchor="middle" font-size="11.5" fill="#4D5B77">failures over</text>
<text x="227" y="105" text-anchor="middle" font-size="11.5" fill="#4D5B77">threshold</text>
<line x1="435" y1="112" x2="547" y2="112" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#cb-ar)"/>
<text x="492" y="92" text-anchor="middle" font-size="11.5" fill="#4D5B77">cool-down</text>
<text x="492" y="105" text-anchor="middle" font-size="11.5" fill="#4D5B77">elapses</text>
<path d="M625 136 C625 200, 95 200, 95 140" fill="none" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#cb-ar)"/>
<text x="360" y="202" text-anchor="middle" font-size="11.5" fill="#4D5B77">probes succeed: close</text>
<text x="20" y="242" font-size="11" font-weight="600" letter-spacing="1.6" fill="#4A78B0">WHERE IT SITS</text>
<rect x="20" y="262" width="140" height="64" rx="16" fill="#fff" stroke="#CED5E0"/>
<text x="90" y="290" text-anchor="middle" font-size="14" font-weight="600" fill="#0F1B31">AI clients</text>
<text x="90" y="309" text-anchor="middle" font-size="11" fill="#59627E">Copilot, VS Code, IntelliJ</text>
<line x1="160" y1="294" x2="206" y2="294" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#cb-ar)"/>
<rect x="210" y="254" width="310" height="80" rx="18" fill="rgba(74,120,176,.08)" stroke="#4A78B0"/>
<text x="365" y="274" text-anchor="middle" font-size="12.5" font-weight="600" fill="#0F1B31">MCP server</text>
<rect x="226" y="284" width="130" height="36" rx="12" fill="#fff" stroke="#CED5E0"/>
<text x="291" y="307" text-anchor="middle" font-size="12.5" fill="#0F1B31">Rate limiter</text>
<rect x="374" y="284" width="130" height="36" rx="12" fill="#0F1B31"/>
<text x="439" y="307" text-anchor="middle" font-size="12.5" fill="#fff">Circuit breaker</text>
<line x1="520" y1="294" x2="566" y2="294" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#cb-ar)"/>
<rect x="570" y="262" width="130" height="64" rx="16" fill="#fff" stroke="#CED5E0"/>
<text x="635" y="290" text-anchor="middle" font-size="14" font-weight="600" fill="#0F1B31">Platform API</text>
<text x="635" y="309" text-anchor="middle" font-size="11" fill="#59627E">Terraform Enterprise</text>
</svg>
<figcaption id="cb-cap">The rate limiter protects the platform from us. The breaker protects us, and the platform, when it is already struggling.</figcaption>
</figure>

## Where I used it {#practice}

In my current role at J.P. Morgan I designed and built an MCP server that puts Terraform Enterprise in front of AI assistants: 24 read-only tools and 32 shared prompts that engineers use from GitHub Copilot, VS Code, IntelliJ and internal AI development tools. It lets them diagnose a failed run, understand a policy failure or find drift in seconds, without raising a ticket.

The platform behind it runs **80,000 to 100,000 Terraform runs a day**. That changes the question. The server is a convenience, but the platform is critical, so the first design rule was that the convenience must never become a new way to hurt the critical thing.

AI clients are an unusual kind of caller. They are tireless, they loop, and when something fails they tend to try again. In the first six weeks in production the server handled **more than 173 million MCP requests, about 4.1 million a day**, counting both capability discovery and tool calls. Traffic of that shape, pointed at a busy platform API, is exactly what rate limiting and circuit breakers are for, so both sit between the server and the platform as part of the core controls, next to per-user sign-in, read-only access, secret redaction and a full audit trail.

The rest of the resilience story supports them: the service runs active-active across two AWS regions, it was stress tested before rollout, and its health is visible on dashboards in Splunk, Grafana and Datadog.

## Trade-offs I'd defend {#tradeoffs}

**Fail fast beats wait longer, especially for agents.** A clear, quick error such as "the platform is busy, try again shortly" lets an assistant tell the engineer what happened. A thirty-second hang usually ends in a vague timeout and another retry. I'd rather an AI client got an honest "no" than a slow "maybe".

**Count the right failures.** Timeouts, 5xx and 429 responses say the dependency is in trouble. A 404 or a validation error says the caller asked for something wrong. If client errors open the breaker, one engineer with a typo can switch the service off for everyone.

**Choose the granularity on purpose.** One breaker for the whole dependency is simple but blunt: a slow log-download endpoint can trip it and block quick, healthy lookups. One breaker per operation is precise but each one sees less traffic, so it takes longer to notice a real failure. I start per dependency and split out an operation only when it behaves differently.

**Keep breaker state local unless you have a reason not to.** With many containers, each instance learning on its own is slightly slower to react, but it needs no shared store. A shared store adds a dependency that can itself fail at the worst moment.

**Retries need a budget.** Retries inside a breaker should be capped, spaced out with backoff and jitter, and never attempted while it is open. Otherwise the retry logic becomes the load that keeps the dependency down.

**Rate limits and breakers are different tools.** A rate limit is proactive and protects the dependency from you. A breaker is reactive and protects you from the dependency. A service that faces AI clients needs both.

## Questions I'd ask in a design review {#questions}

<details class="fm-q"><summary>What is the difference between a retry and a circuit breaker?</summary><div>
<p>A retry assumes the failure is brief and tries again. A breaker assumes the failure may last and stops trying for a while. They work together: retry a few times with backoff for transient errors, and let the breaker stop all calls when failures persist, so retries don't pile on to an outage.</p>
</div></details>

<details class="fm-q"><summary>How do you choose the threshold and the cool-down?</summary><div>
<p>From the dependency's normal behaviour, not from a default. Look at its usual error rate and latency, set the threshold clearly above normal noise, require a minimum number of calls in the window so a handful of failures at low traffic doesn't trip it, and set the cool-down near the dependency's typical recovery time. Then test it under load and adjust.</p>
</div></details>

<details class="fm-q"><summary>Why does the breaker need a half-open state?</summary><div>
<p>Without it you have two bad choices: stay open for a fixed time and keep rejecting calls after the dependency has recovered, or close all at once and send the full load to a service that may still be weak. Half-open sends a few probes first, so recovery is checked before traffic returns.</p>
</div></details>

<details class="fm-q"><summary>What does the caller see when the breaker is open?</summary><div>
<p>Something useful. Ideally a fallback, such as cached or partial data clearly labelled as such. If there is none, a fast error that says the service is temporarily unavailable and when to try again. For AI clients this matters even more, because the model will turn whatever it receives into an answer for a person.</p>
</div></details>

<details class="fm-q"><summary>How do you know your breakers work in production?</summary><div>
<p>Make them visible and test them on purpose. Emit state changes, rejected-call counts and probe results as metrics, put them on the service dashboards, and alert when a breaker opens. Before launch, stress test and inject failures into the dependency to watch the breaker open, probe and close as designed.</p>
</div></details>
