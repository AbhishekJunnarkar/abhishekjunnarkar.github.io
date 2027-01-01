---
title: "An MCP server for an infrastructure-as-code platform"
subtitle: "A design review of putting Terraform Enterprise in front of AI assistants, safely"
description: "Requirements, scale, design and bottlenecks of a read-only MCP server for Terraform Enterprise, written up as a design review."
shelf: design-reviews
mode: practice
updated: 2026-12-17
related_stories: [enterprise-ai-access-infrastructure-platforms-mcp, mcp-architecture-decisions, rag-vs-agents-with-tools, hidden-machinery-behind-agentic-ai]
---

## Concept {#concept}

The **Model Context Protocol (MCP)** is an open standard for connecting AI applications to tools and data. A server describes what it offers, and any MCP-aware client (an IDE assistant, a chat app, an agent) can discover and use it. A server exposes three kinds of capability:

- **Tools**: actions the model can call, each with a name, a description and an input schema.
- **Resources**: data the client can read into context.
- **Prompts**: reusable, parameterised instructions that package a workflow, such as "explain why this run failed".

The client first asks what the server offers (discovery), then calls tools as the model decides it needs them. That makes MCP a "write once, use from every assistant" layer: one server instead of a plugin per IDE.

The design problem in this review: engineers using an infrastructure-as-code platform spent time on questions the platform could already answer, such as why a run failed, why a policy check blocked it, where drift is, which workspaces sit idle and cost money, and which are on outdated versions. Each question often became a ticket to the platform team. The aim was to let engineers ask their AI assistant directly, without giving that assistant the power to change anything.

## Diagram {#diagram}

<figure class="fm-figure" role="group" aria-labelledby="mcp-cap">
<svg viewBox="0 0 720 430" role="img" aria-label="AI clients reach the MCP server through Route 53, served active-active in two AWS regions on ECS Fargate behind load balancers, which calls Terraform Enterprise with read-only, per-user access">
<defs><marker id="mcp-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#4A78B0"/></marker></defs>
<text x="20" y="116" font-size="11" font-weight="600" letter-spacing="1.6" fill="#4A78B0">CLIENTS</text>
<rect x="20" y="130" width="150" height="36" rx="12" fill="#fff" stroke="#CED5E0"/>
<text x="95" y="153" text-anchor="middle" font-size="12.5" fill="#0F1B31">GitHub Copilot</text>
<rect x="20" y="176" width="150" height="36" rx="12" fill="#fff" stroke="#CED5E0"/>
<text x="95" y="199" text-anchor="middle" font-size="12.5" fill="#0F1B31">VS Code, IntelliJ</text>
<rect x="20" y="222" width="150" height="36" rx="12" fill="#fff" stroke="#CED5E0"/>
<text x="95" y="245" text-anchor="middle" font-size="12.5" fill="#0F1B31">Internal AI dev tools</text>
<line x1="170" y1="194" x2="202" y2="194" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#mcp-ar)"/>
<rect x="205" y="166" width="90" height="56" rx="14" fill="#fff" stroke="#CED5E0"/>
<text x="250" y="191" text-anchor="middle" font-size="12.5" font-weight="600" fill="#0F1B31">Route 53</text>
<text x="250" y="208" text-anchor="middle" font-size="10.5" fill="#59627E">DNS routing</text>
<path d="M295 186 C318 186, 312 112, 334 112" fill="none" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#mcp-ar)"/>
<path d="M295 202 C318 202, 312 296, 334 296" fill="none" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#mcp-ar)"/>
<rect x="338" y="36" width="222" height="150" rx="18" fill="rgba(74,120,176,.08)" stroke="#4A78B0"/>
<text x="352" y="58" font-size="11" font-weight="600" letter-spacing="1.4" fill="#4A78B0">AWS REGION A</text>
<rect x="356" y="70" width="186" height="30" rx="10" fill="#fff" stroke="#CED5E0"/>
<text x="449" y="90" text-anchor="middle" font-size="12" fill="#0F1B31">ALB / NLB</text>
<rect x="356" y="108" width="186" height="34" rx="10" fill="#0F1B31"/>
<text x="449" y="130" text-anchor="middle" font-size="12.5" font-weight="600" fill="#fff">MCP server · ECS Fargate</text>
<text x="449" y="164" text-anchor="middle" font-size="10.5" fill="#4D5B77">sign-in · entitlements · redaction</text>
<text x="449" y="178" text-anchor="middle" font-size="10.5" fill="#4D5B77">audit · rate limits · breakers</text>
<rect x="338" y="220" width="222" height="150" rx="18" fill="rgba(74,120,176,.08)" stroke="#4A78B0"/>
<text x="352" y="242" font-size="11" font-weight="600" letter-spacing="1.4" fill="#4A78B0">AWS REGION B</text>
<rect x="356" y="254" width="186" height="30" rx="10" fill="#fff" stroke="#CED5E0"/>
<text x="449" y="274" text-anchor="middle" font-size="12" fill="#0F1B31">ALB / NLB</text>
<rect x="356" y="292" width="186" height="34" rx="10" fill="#0F1B31"/>
<text x="449" y="314" text-anchor="middle" font-size="12.5" font-weight="600" fill="#fff">MCP server · ECS Fargate</text>
<text x="449" y="348" text-anchor="middle" font-size="10.5" fill="#4D5B77">sign-in · entitlements · redaction</text>
<text x="449" y="362" text-anchor="middle" font-size="10.5" fill="#4D5B77">audit · rate limits · breakers</text>
<path d="M560 125 C585 125, 578 190, 598 190" fill="none" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#mcp-ar)"/>
<path d="M560 309 C585 309, 578 222, 598 222" fill="none" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#mcp-ar)"/>
<text x="655" y="148" text-anchor="middle" font-size="11" font-weight="600" fill="#4A78B0">read-only</text>
<rect x="600" y="160" width="110" height="92" rx="16" fill="#fff" stroke="#CED5E0"/>
<text x="655" y="190" text-anchor="middle" font-size="13" font-weight="600" fill="#0F1B31">Terraform</text>
<text x="655" y="207" text-anchor="middle" font-size="13" font-weight="600" fill="#0F1B31">Enterprise</text>
<text x="655" y="228" text-anchor="middle" font-size="10.5" fill="#59627E">80–100k runs</text>
<text x="655" y="241" text-anchor="middle" font-size="10.5" fill="#59627E">a day</text>
<text x="20" y="400" font-size="11" font-weight="600" letter-spacing="1.6" fill="#4A78B0">BUILT AS CODE</text>
<text x="20" y="420" font-size="12" fill="#4D5B77">7 layered Terraform workspaces per region and environment, 21 in all, through one composite CI/CD pipeline</text>
</svg>
<figcaption id="mcp-cap">One server, many assistants. Every request carries the engineer's own identity, and nothing on the path can write to the platform.</figcaption>
</figure>

## Where I used it {#practice}

I lead the team that designed and built this server in my current role at J.P. Morgan, and I worked hands-on in both the design and the code. It became my division's first MCP server released to customers, and it is written in Python.

### Requirements

- **Answer real questions without a ticket:** failed runs, policy failures, drift, idle cost and outdated versions.
- **Read-only.** No tool can change infrastructure.
- **The engineer's own identity on every call.** Per-user enterprise sign-in, so each person sees only what their entitlements allow.
- **Safe output.** Secrets are redacted before anything reaches a model.
- **Accountable.** A full audit trail of who asked for what.
- **Do no harm.** The platform behind it runs 80,000 to 100,000 Terraform runs a day and must not notice the new traffic.
- **Work from the tools engineers already use:** GitHub Copilot, VS Code, IntelliJ and internal AI development tools.

### Scale

The server was **piloted with about 50 engineers across 5 teams**. Request volume is a poor guide to use here, because AI clients re-read the tool list again and again. So plan capacity for all the traffic, but count endpoint hits, discovery calls and successful tool calls separately, and judge adoption by the last one.

### Design

- **Capabilities:** 24 read-only tools and 32 shared prompts covering workspaces, runs, plan and apply logs, policy checks, projects and the private module registry.
- **Runtime:** containers on ECS Fargate behind application and network load balancers, **active-active across two AWS regions**, with Route 53 in front.
- **Infrastructure as code:** seven layered Terraform workspaces per region and environment (IAM, certificates, network, compute with load balancers, security groups, DNS and so on), 21 workspaces in all, delivered through one composite CI/CD pipeline.
- **Controls:** per-user sign-in scoped to entitlements, no write access, secret redaction, full audit trail, rate limiting and circuit breakers.
- **Operations:** dashboards in Splunk, Grafana and Datadog, and stress testing before rollout.

### Bottlenecks and risks, and how they were handled

- **Load on a critical platform.** AI clients loop and retry. Rate limits and circuit breakers sit between the server and the platform. More on this in the [circuit breakers note]({{ '/field-manual/circuit-breakers/' | relative_url }}).
- **A region going down.** Active-active across two regions means losing one doesn't stop the service.
- **A fast-moving protocol.** A major MCP SDK upgrade, from 1.x to 2.x, was proven against a pre-upgrade baseline before release, and threat-model, container and open-source findings were remediated.

The outcome that matters: engineers now diagnose failed runs, explain policy failures and find drift, idle cost and outdated versions themselves, in seconds.

## Trade-offs I'd defend {#tradeoffs}

**Read-only first.** Most of the value in a platform conversation is diagnosis: what happened, why, and what's out of date. Write actions such as starting a run carry far more risk and need approval flows. Shipping read-only first gave engineers the value quickly and let trust build before anyone asks the assistant to change things.

**The user's identity, not a service account.** A shared service account is simpler, but it would let anyone see everything the account can see, and the audit trail would say "the bot did it". Per-user sign-in keeps the platform's existing entitlements in force and makes every call traceable to a person. The cost is more work in authentication.

**A remote shared server, not a local one on every laptop.** A local server needs no infrastructure, but every engineer runs a different version and controls live on machines you don't manage. A central server gives one place for identity, redaction, rate limits, audit and upgrades.

**Tools and prompts both matter.** Tools give the model reach; prompts encode how an expert would use it. Twenty-four tools is a lot for a model to choose from, so clear names, tight descriptions and shared prompts for common workflows make tool selection more reliable.

**Active-active over active-passive.** A standby region is cheaper but only proves itself during a failover, which is when you least want surprises. Serving from both regions all the time keeps both honest.

**Count what you mean.** MCP clients call discovery often, so a request count mixes discovery with real tool use. Report them separately when you talk about adoption.

## Questions I'd ask in a design review {#questions}

<details class="fm-q"><summary>Why MCP rather than a REST API or a plugin for each IDE?</summary><div>
<p>The platform already has a REST API, but an AI assistant needs more than endpoints: it needs tools described in a way a model can choose between, and workflows it can follow. MCP provides that once, in a standard every major assistant speaks, so one server serves Copilot, VS Code, IntelliJ and other clients instead of one plugin per tool.</p>
</div></details>

<details class="fm-q"><summary>How do you stop an AI assistant from doing damage?</summary><div>
<p>Remove the ability, rather than rely on the model's judgement. Read-only tools, so there is nothing destructive to call. The engineer's own identity and entitlements on every request. Secrets redacted before output reaches the model. A full audit trail. Rate limits and circuit breakers so even a looping agent can't overload the platform.</p>
</div></details>

<details class="fm-q"><summary>How does it handle heavy traffic from AI clients?</summary><div>
<p>By scaling out rather than up. The server runs as containers on ECS Fargate behind load balancers, active-active in two regions, so capacity grows by adding tasks. Rate limiting keeps the load on the platform itself within agreed bounds, whatever the clients do.</p>
</div></details>

<details class="fm-q"><summary>How do you release changes safely when the protocol itself is moving?</summary><div>
<p>Treat the SDK as a dependency with real risk. Capture a baseline of tool behaviour before the change, prove the new version against it, stress test, and clear security findings before release. Infrastructure changes go through the same CI/CD pipeline as everything else.</p>
</div></details>

<details class="fm-q"><summary>What would you add next?</summary><div>
<p>Carefully chosen write actions behind explicit human approval, with the same identity and audit model. Better usage analytics that separate discovery from tool calls and interactive users from automation. And evaluations of tool selection, so changes to tool descriptions can be measured rather than guessed.</p>
</div></details>
