---
title: "Enterprise MCP Server: How Do You Let AI Look Without Letting It Touch?"
subtitle: "How engineers came to ask their own AI assistant why a Terraform run failed, and why it could only ever answer."
date: 2027-01-01
series: system-design
topic: Builder's Toolkit
tags: ["MCP", "Terraform", "Agentic AI", "Architecture"]
description: "The problem, design and outcome of a read-only MCP server over Terraform Enterprise: 24 tools, 32 prompts, per-user access and two AWS regions."
full_text: true
hook: >-
  A Terraform run fails. The reason is in the log, but the log is long, so the engineer raises a ticket and waits for somebody on the platform team to read it for them. An AI assistant could read that log in seconds. It’s already open in the next window. So why not just connect the two?
questions:
  - q: "What could go wrong if an assistant only reads logs?"
    a: "Logs can contain secrets. Anything the assistant reads, it can repeat, so secrets have to be removed before the text reaches the model."
  - q: "Why build one central server and not a plugin for each editor?"
    a: "Because the Model Context Protocol is a shared standard. One server works with every assistant that speaks it, and the controls live in one place."
  - q: "How does an AI client find a tool it has never seen?"
    a: "It looks in a registry, connects to the server and asks what’s on offer. The server describes its own tools."
burning: "If an assistant can explain a failed run, why not let it fix the run as well?"
plot: >-
  This is the story behind the Enterprise MCP Server on my home page. I led its design and build, hands-on, and it became my division’s first Model Context Protocol server released to customers. We start with the tickets, follow one question through the system, and look at the choices that shaped it.
climax: >-
  **Because explaining a run needs access, and changing one needs trust.** Most of the value was in the diagnosis: what happened, why, and what’s out of date. Starting a run or applying a change carries far more risk and needs an approval flow around it. So the first version shipped the half that couldn’t break anything. Trust can grow from there, and write actions can follow, each one behind a person who says yes.
---

## The problem: questions the platform could already answer

Terraform describes infrastructure as code. Terraform Enterprise is the shared platform that runs that code for a whole organisation. The one in this story, at a large regulated bank, handles 80,000 to 100,000 runs a day.

At that scale, people ask the same few questions again and again:

- Why did my run fail?
- Why did a policy check block it?
- Where has real infrastructure drifted away from the code?
- Which workspaces sit idle and cost money, and which are on old versions?

The platform knew every answer. Finding one took time, and many of these questions became tickets for the platform team.

AI assistants looked like the obvious help, with two catches. Terraform logs can contain secrets. And an assistant that’s allowed to act on the platform could change live infrastructure.

## The solution: one server, many assistants

We built a central, read-only server in Python that speaks the **Model Context Protocol**, or MCP. MCP is an open standard that lets an AI application discover tools and call them. An engineer asks a question in plain language, in the tool they already have open, and sees only what their own access allows.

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
</svg><figcaption>Any client that speaks MCP can find the server, ask what it offers and call it.</figcaption></figure>

The server offers **24 read-only tools and 32 shared prompts**. The tools cover workspaces, runs, plan and apply logs, policy checks, projects and the private module registry. The prompts package the way an experienced engineer would use them, such as “explain why this run failed”.

It’s also listed in an MCP registry, which works like a directory. GitHub Copilot, IntelliJ, VS Code, Claude CLI, Agent Studio, Agent SDKs and custom agentic systems can discover the tools there and call them straight away. Nobody has to write a new integration for each client.

<details class="fm-q"><summary>Terraform Enterprise already has an API. Why add MCP?</summary><div><p>An API tells a program which addresses exist. An assistant needs more: tools described clearly enough for a model to choose between them, and prompts that show how to combine them. MCP provides that once, for every client.</p></div></details>

## Security and governance: follow one question

Suppose an engineer types, “Why did my last run fail?” Here’s the path that question takes.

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
</svg><figcaption>Three checks on the way in, one on the way out, and a record of every request.</figcaption></figure>

**It’s asked as the engineer.** The request carries that person’s own identity, not a shared account. They see what their access already allows and nothing more, and the record shows a person’s name.

**It can’t change anything.** None of the 24 tools writes to the platform. An assistant can’t be talked into using a tool that doesn’t exist.

**It can’t flood the platform.** AI clients loop and retry in a way that people don’t. Rate limits and [circuit breakers](/field-manual/circuit-breakers/) sit in between, so the new convenience never slows down the thing everyone depends on.

**Its answer is cleaned.** Secrets are redacted before any output reaches the model.

The server went through AI governance, safety and security reviews before it was approved for production. Building these controls in from the start gave those reviews something concrete to examine. The general pattern is in [what actually stops an agent from doing damage](/stories/ai-agent-guardrails-what-stops-an-agent/).

## Resilience: two regions, both working

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 190" role="img" aria-label="Route 53 sends requests to two AWS regions. Each runs the MCP server on ECS Fargate behind load balancers, and both serve traffic all the time." xmlns="http://www.w3.org/2000/svg"><defs><marker id="er-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="10" y="68" width="120" height="54" rx="12"/><text x="70" y="100" class="sd-t">AI clients</text></g>
<g class="sd-n sd-store"><rect x="176" y="68" width="124" height="54" rx="12"/><text x="238" y="91" class="sd-t">Route 53</text><text x="238" y="109" class="sd-s">DNS routing</text></g>
<g class="sd-n sd-edge"><rect x="380" y="14" width="330" height="62" rx="12"/><text x="545" y="40" class="sd-t">AWS region A, serving</text><text x="545" y="59" class="sd-s">load balancers, MCP server on ECS Fargate</text></g>
<g class="sd-n sd-edge"><rect x="380" y="114" width="330" height="62" rx="12"/><text x="545" y="140" class="sd-t">AWS region B, serving</text><text x="545" y="159" class="sd-s">load balancers, MCP server on ECS Fargate</text></g>
<path class="sd-e" d="M130,95 H174" marker-end="url(#er-a)"/><path class="sd-e" d="M300,95 H340 V45 H378" marker-end="url(#er-a)"/><path class="sd-e" d="M340,95 V145 H378" marker-end="url(#er-a)"/>
</svg><figcaption>Both regions carry real traffic all the time, so there’s no untested spare.</figcaption></figure>

The server runs as containers on AWS, active-active across two regions. I prefer this to keeping one region on standby. A standby costs less, but it only proves itself during a failover, which is the worst moment for a surprise.

The infrastructure is code too: 21 layered Terraform workspaces, delivered through one pipeline. When the MCP software kit had a major upgrade, we compared the new version with a recorded baseline of the old one before we released it.

<details class="fm-q"><summary>Why not run a small copy on every laptop?</summary><div><p>It needs no infrastructure, which is tempting. But everyone ends up on a different version, and the controls sit on machines you don’t manage. A central server gives you one place for identity, redaction, limits, audit and upgrades.</p></div></details>

## Observability: count what you mean

Dashboards in Splunk, Grafana and Datadog show how the server is doing. The harder question is whether people find it useful, and here the obvious number misleads.

AI clients read the list of tools again and again, and each read is a request. Total requests can look wonderful while nobody gets an answer. So judge adoption by **successful tool calls**, and keep the discovery traffic separate.

## The outcome

We piloted the server with about 50 engineers across 5 teams, and it’s now in production. Engineers diagnose a failed run in seconds, without a platform ticket. They can also see for themselves why a policy blocked them, and where there’s drift, idle cost or an outdated version.

## My part in it

- Led the design and build, hands-on, in both the architecture and the code.
- Shaped the read-only, per-user access model, with redaction, audit and limits around it.
- Designed the active-active setup on AWS.
- Created the architecture diagrams and decision records, and took the design through its reviews.

**Built with:** Python, MCP, Terraform Enterprise, AWS ECS Fargate, load balancers, Route 53, Splunk, Grafana and Datadog.

If you’d like the version I’d defend in a design review, with the trade-offs and harder questions, it’s in the [Field Manual](/field-manual/mcp-server-design/).

One question is still open. The assistant knows what went wrong. Often it could write the fix. And we still gave it no way to press the button.
