---
title: "Enterprise AI Access Solution for Infrastructure Platforms"
subtitle: "A Model Context Protocol (MCP) server that gives AI assistants governed, read-only access to Terraform Enterprise."
date: 2027-01-01
series: system-design
topic: Builder's Toolkit
tags: ["MCP", "Enterprise architecture", "AI governance", "Terraform", "Agentic AI"]
description: "An enterprise architecture case study: governed, read-only AI access to Terraform Enterprise through an MCP server. Business problem, decisions, governance, operating model and outcome."
full_text: true
hook: >-
  Every large enterprise now faces the same architecture decision. AI assistants have arrived on engineers’ desktops, and the platforms that run the business hold the answers those engineers need. Connect the two without a design, and you’ve given a probabilistic system a route into critical infrastructure. Refuse, and the knowledge stays locked behind tickets. I led the work on a third option.
questions:
  - q: "Where should control sit when many AI clients need one platform?"
    a: "In a single access layer in front of the platform. Identity, entitlements, redaction, limits and audit are then designed once and apply to every client."
  - q: "Why is an open protocol an enterprise decision and not only a technical one?"
    a: "Because it separates the platform from the choice of AI vendor. Clients can change without a new integration each time."
  - q: "How should an enterprise measure adoption of an AI service?"
    a: "By completed work. Request volume is inflated by AI clients that re-read the tool list, so successful tool calls are the honest measure."
burning: "How much authority should an enterprise give an AI system in its first release?"
plot: >-
  This is the architecture behind the solution on my home page. It became my division’s first Model Context Protocol server released to customers. I’ll take it in the order I’d present it to an architecture board: the business problem, the decisions and what each one cost, governance, the operating model and the outcome.
climax: >-
  **Enough to inform a decision, and not enough to make one.** Most of the value was in diagnosis: what happened, why, and what’s out of date. That needed access, not authority. Starting a run or applying a change carries far more risk and needs an approval flow around it, so both were ruled out of the first version. Authority can then be extended one step at a time, on evidence, with a person accountable for each approval. I’d apply the same sequence to any AI system that sits near something critical.
---

## The business problem

Terraform Enterprise is the shared platform through which a large regulated bank provisions its infrastructure. It handles 80,000 to 100,000 runs a day. At that scale, small delays in understanding become an enterprise cost.

Engineers lost time on questions the platform could already answer:

- **Delivery:** why a run failed, and why a policy check blocked it.
- **Risk:** where live infrastructure has drifted away from the approved code.
- **Cost and currency:** which workspaces sit idle, and which run outdated versions.

Many of these became tickets, so a specialist platform team spent time relaying information.

AI assistants offered a way to remove that step, with two constraints that no productivity gain could outweigh. Terraform logs can contain secrets. And an assistant with write access could change live infrastructure.

## The solution: one governed access layer

The solution is a central, read-only server, written in Python, that speaks the **Model Context Protocol (MCP)**, an open standard through which AI applications discover tools and call them. Engineers ask in plain language, from the tools they already use, and see only what their own access allows.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 300" role="img" aria-label="Three groups of AI clients, coding assistants, command line and studio tools, and custom agents, find the server through an MCP registry and then call it. The server offers 24 read-only tools and 32 prompts, and reads from Terraform Enterprise." xmlns="http://www.w3.org/2000/svg"><defs><marker id="em-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="10" y="96" width="210" height="54" rx="12"/><text x="115" y="119" class="sd-t">Coding assistants</text><text x="115" y="137" class="sd-s">Copilot, IntelliJ, VS Code</text></g>
<g class="sd-n sd-client"><rect x="10" y="164" width="210" height="54" rx="12"/><text x="115" y="187" class="sd-t">Command line and studio</text><text x="115" y="205" class="sd-s">Claude CLI, Agent Studio</text></g>
<g class="sd-n sd-client"><rect x="10" y="232" width="210" height="54" rx="12"/><text x="115" y="255" class="sd-t">Custom agents</text><text x="115" y="273" class="sd-s">built with Agent SDKs</text></g>
<g class="sd-n sd-store"><rect x="290" y="14" width="190" height="54" rx="12"/><text x="385" y="37" class="sd-t">MCP registry</text><text x="385" y="55" class="sd-s">which servers exist?</text></g>
<g class="sd-n sd-edge"><rect x="290" y="156" width="190" height="70" rx="12"/><text x="385" y="186" class="sd-t">MCP server</text><text x="385" y="205" class="sd-s">24 tools, 32 prompts</text></g>
<g class="sd-n sd-ext"><rect x="570" y="156" width="140" height="70" rx="12"/><text x="640" y="186" class="sd-t">Terraform</text><text x="640" y="204" class="sd-t">Enterprise</text></g>
<path class="sd-e sd-dash" d="M115,96 V41 H288" marker-end="url(#em-a)"/><text x="126" y="33" class="sd-el">1 discover</text>
<path class="sd-e" d="M220,123 H252 V191 H288" marker-end="url(#em-a)"/><path class="sd-e" d="M220,191 H288" marker-end="url(#em-a)"/><path class="sd-e" d="M220,259 H252 V191"/>
<text x="260" y="146" class="sd-el">2 call</text>
<path class="sd-e" d="M480,191 H568" marker-end="url(#em-a)"/><text x="525" y="181" class="sd-el" text-anchor="middle">read only</text>
</svg><figcaption>One governed access layer, reused by every AI client in the organisation.</figcaption></figure>

It exposes **24 read-only tools and 32 shared prompts**. The tools cover workspaces, runs, plan and apply logs, policy checks, projects and the private module registry. The prompts capture how an experienced engineer would approach a common task, so good practice is shared along with the access.

The server is listed in an MCP registry, which acts as a directory. GitHub Copilot, IntelliJ, VS Code, Claude CLI, Agent Studio, Agent SDKs and custom agentic systems can discover its tools and call them straight away. That’s the strategic point: **the enterprise integrates the platform once, and each new AI client arrives as a consumer and not as a project.**

<details class="fm-q"><summary>Terraform Enterprise already has an API. What does MCP add?</summary><div><p>An API serves programs whose authors have read its documentation. An AI client needs capabilities described clearly enough for a model to choose between them, and prompts that show how to combine them. MCP provides both in one standard form for every client.</p></div></details>

## The architecture decisions, and what each one cost

Five decisions shaped the solution. Each has a price, and I’d expect an architecture board to ask about it.

| Decision | Why I favour it | What it costs |
|---|---|---|
| Open protocol over a plugin for each tool | One integration serves every client, with no tie to one AI vendor | A standard that’s still moving |
| Central service over local copies | One place for identity, audit and upgrades | A service to run and keep available |
| Read-only first | Value early, at a risk that can be verified | Engineers still make the change themselves |
| The engineer’s identity over a shared account | Existing entitlements hold, and every call is traceable | More work in authentication |
| Two active regions over a standby | Recovery is proven every day | Higher running cost |

The first two decide where control lives. An open protocol keeps the choice of AI client open. A central service means that a control is changed once, and not on every laptop.

The third and fourth decide how much risk the enterprise takes on. None of the tools can write, so that assurance doesn’t depend on how a model behaves. Because each request carries a person’s own identity, the access rights the organisation has already approved stay in force.

The fifth is about resilience, and I return to it below.

## Governance by design

Consider a single request: “Why did my last run fail?”

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 262" role="img" aria-label="The question passes through sign-in as the engineer, an entitlement check, and rate limits with circuit breakers, and then reaches Terraform Enterprise. The answer comes back through secret redaction. Every request is written to an audit trail." xmlns="http://www.w3.org/2000/svg"><defs><marker id="eq-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="10" y="20" width="112" height="58" rx="12"/><text x="66" y="45" class="sd-t">Engineer</text><text x="66" y="63" class="sd-s">and assistant</text></g>
<g class="sd-n sd-guard"><rect x="150" y="20" width="118" height="58" rx="12"/><text x="209" y="45" class="sd-t">Sign-in</text><text x="209" y="63" class="sd-s">as themselves</text></g>
<g class="sd-n sd-guard"><rect x="296" y="20" width="118" height="58" rx="12"/><text x="355" y="45" class="sd-t">Entitlements</text><text x="355" y="63" class="sd-s">may they see it?</text></g>
<g class="sd-n sd-guard"><rect x="442" y="20" width="118" height="58" rx="12"/><text x="501" y="45" class="sd-t">Pace</text><text x="501" y="63" class="sd-s">limits, breakers</text></g>
<g class="sd-n sd-ext"><rect x="588" y="20" width="122" height="58" rx="12"/><text x="649" y="45" class="sd-t">Terraform</text><text x="649" y="63" class="sd-t">Enterprise</text></g>
<path class="sd-e" d="M122,49 H148" marker-end="url(#eq-a)"/><path class="sd-e" d="M268,49 H294" marker-end="url(#eq-a)"/><path class="sd-e" d="M414,49 H440" marker-end="url(#eq-a)"/><path class="sd-e" d="M560,49 H586" marker-end="url(#eq-a)"/>
<g class="sd-n sd-guard"><rect x="296" y="112" width="118" height="56" rx="12"/><text x="355" y="136" class="sd-t">Redaction</text><text x="355" y="154" class="sd-s">secrets removed</text></g>
<path class="sd-e" d="M649,78 V140 H416" marker-end="url(#eq-a)"/><path class="sd-e" d="M296,140 H66 V80" marker-end="url(#eq-a)"/><text x="540" y="132" class="sd-el" text-anchor="middle">log text</text><text x="180" y="132" class="sd-el" text-anchor="middle">safe answer</text>
<g class="sd-n sd-store"><rect x="10" y="200" width="700" height="48" rx="12"/><text x="360" y="220" class="sd-t">Audit trail</text><text x="360" y="237" class="sd-s">who asked for what, on every request</text></g>
</svg><figcaption>Three controls on the way in, one on the way out, and a record of every request.</figcaption></figure>

Each control answers a question that a risk function will ask.

- **Who is asking?** The engineer, under their own sign-in.
- **What may they see?** Only what their entitlements already allow.
- **Could it harm the platform?** Rate limits and [circuit breakers](/field-manual/circuit-breakers/) protect it from AI clients that loop or retry.
- **Could it expose a secret?** Secrets are redacted before any output reaches the model.
- **Can we account for it afterwards?** Every request is audited.

I took the solution through AI governance, safety and security reviews, and it was approved for production. The lesson I’d pass on is to treat those reviewers as users of the architecture. A control they can verify is worth more than an assurance they have to accept. I’ve written more on this in [governing what has no precedent](/stories/architecture-governance-without-precedent/).

## The operating model

An AI service needs an operating model as much as it needs a design. This one rests on four parts.

**Resilience.** The server runs in containers on AWS, active-active across two regions.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 190" role="img" aria-label="Route 53 sends requests to two AWS regions. Each runs the MCP server on ECS Fargate behind load balancers, and both serve traffic all the time." xmlns="http://www.w3.org/2000/svg"><defs><marker id="er-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="10" y="68" width="120" height="54" rx="12"/><text x="70" y="100" class="sd-t">AI clients</text></g>
<g class="sd-n sd-store"><rect x="176" y="68" width="124" height="54" rx="12"/><text x="238" y="91" class="sd-t">Route 53</text><text x="238" y="109" class="sd-s">DNS routing</text></g>
<g class="sd-n sd-edge"><rect x="380" y="14" width="330" height="62" rx="12"/><text x="545" y="40" class="sd-t">AWS region A, serving</text><text x="545" y="59" class="sd-s">load balancers, MCP server on ECS Fargate</text></g>
<g class="sd-n sd-edge"><rect x="380" y="114" width="330" height="62" rx="12"/><text x="545" y="140" class="sd-t">AWS region B, serving</text><text x="545" y="159" class="sd-s">load balancers, MCP server on ECS Fargate</text></g>
<path class="sd-e" d="M130,95 H174" marker-end="url(#er-a)"/><path class="sd-e" d="M300,95 H340 V45 H378" marker-end="url(#er-a)"/><path class="sd-e" d="M340,95 V145 H378" marker-end="url(#er-a)"/>
</svg><figcaption>Active-active: both regions carry live traffic, so there’s no untested spare.</figcaption></figure>

A standby region costs less, but it only proves itself during a failover, which is the worst moment for a surprise.

**Repeatable delivery.** The infrastructure is code: 21 layered Terraform workspaces, delivered through one pipeline.

**Managed change.** The protocol is young and its software kit moves quickly. Before a major upgrade was released, the new version was checked against a recorded baseline of the old one.

**Honest measurement.** Dashboards in Splunk, Grafana and Datadog support operations. For adoption, the measure is successful tool calls. AI clients re-read the list of tools again and again, so total requests can rise while nobody is helped.

<details class="fm-q"><summary>What would have to be true before adding write actions?</summary><div><p>I’d want explicit human approval on each action, the same identity and audit model as today, and evaluations that show how reliably assistants choose the right tool. Then I’d start with the action that’s easiest to reverse.</p></div></details>

## The outcome

The solution was piloted with about 50 engineers across 5 teams, and it’s now in production.

- **Faster diagnosis:** engineers find out why a run failed in seconds, without a platform ticket.
- **Self-service insight:** they can see policy failures, drift, idle cost and outdated versions for themselves.
- **A reusable pattern:** it was the division’s first MCP server released to customers, so the decisions and controls behind it are there for the next platform to build on.

## My role

- **Direction:** led the design and build, and stayed hands-on in both the architecture and the code.
- **Architecture:** created the architecture diagrams and decision records, including the read-only, per-user access model and the active-active design on AWS.
- **Governance:** took the design through architecture and security approval.

**Technology:** Python, MCP, Terraform Enterprise, AWS ECS Fargate, load balancers, Route 53, Splunk, Grafana and Datadog.

The engineering detail, with the trade-offs and design review questions, is in the [Field Manual](/field-manual/mcp-server-design/).

## Where this applies next

The pattern isn’t specific to Terraform. Any platform that holds answers people need, and that would be dangerous to change by accident, has the same shape: an open protocol at the front, the person’s own identity throughout, controls in one place, and evidence before authority.

That last step deserves the most thought, because it’s where ambition and risk meet.
