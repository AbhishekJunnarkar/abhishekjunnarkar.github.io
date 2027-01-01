---
title: "Enterprise AI Access Solution for Infrastructure Platforms"
subtitle: "A Model Context Protocol (MCP) server that gives AI assistants governed, read-only access to Terraform Enterprise."
date: 2027-01-01
minutes: 10
series: system-design
topic: Builder's Toolkit
tags: ["MCP", "Enterprise architecture", "AI governance", "Terraform", "Agentic AI"]
description: "An enterprise architecture case study: governed, read-only AI access to Terraform Enterprise through an MCP server. Business problem, decisions, governance, operating model and outcome."
full_text: true
hook: >-
  Engineers already use AI assistants every day, and it’s natural to want to ask them about the platforms underneath, such as Terraform. The risk is an assistant that can also change live infrastructure. I led the design and build of a server that answers engineers’ questions and can’t make changes.
video:
  src: /assets/video/enterprise-ai-access-infrastructure-platforms-mcp.mp4
  poster: /assets/video/enterprise-ai-access-infrastructure-platforms-mcp.jpg
  length: "2 min 16 s"
  label: "Stickman video: an engineer asks an AI assistant why a run failed, and the assistant can read the platform but can't change it"
  credit: 'Narration is a computer voice. Music: <a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1200076" rel="noopener">“Easy Lemon”</a> by Kevin MacLeod, <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>, looped and mixed under the voice.'
  transcript:
    - "An engineer’s Terraform run has just failed, and they don’t know why. The reason is in the log, somewhere among thousands of lines."
    - "So they raise a ticket with the platform team, and wait. Other engineers have questions too. Which policy blocked me? Which workspaces are out of date? It slows the engineers down, and it takes up the platform team’s time."
    - "The engineer already uses an AI assistant. So why not just ask that? Because the platform doesn’t only hold answers. It also controls live infrastructure, and its logs can contain secrets. An assistant with full access could read a secret, or change something by mistake."
    - "So this design puts a pane of glass between the assistant and the platform. The assistant can see through it, but it can’t reach the controls on the other side."
    - "The glass is a server that speaks MCP, the Model Context Protocol. It has twenty-four tools, and all of them are read-only. It also has thirty-two shared prompts. They show the assistant how an experienced engineer would approach a common task."
    - "Let’s follow one question. Why did my last run fail? First, sign-in. The assistant asks as the engineer, not through a shared account. Next, entitlements. It sees only what that engineer is already allowed to see. Then, limits. If an assistant gets stuck and keeps asking, it’s slowed down. The platform sends back the log. On the way out, any secrets are removed. And every request is written down, so there’s a record of who asked for what."
    - "Seconds later, the engineer knows what went wrong. There’s no ticket, and no waiting. The fix is still theirs to make, because the assistant can’t change anything."
    - "It started as a pilot, with about fifty engineers in five teams. Now it’s in production. The same pattern can work for other platforms too, such as build and deployment pipelines."
    - "That leaves one question. How much authority should an AI system have in its first release? That’s what the rest of this story is about."
questions:
  - q: "Where should control sit when many AI clients need one platform?"
    a: "In a single access layer in front of the platform. Identity, entitlements, redaction, limits and audit are then designed once and apply to every client."
  - q: "Why does an open protocol matter to the enterprise?"
    a: "Because it separates the platform from the choice of AI vendor. Clients can change without a new integration each time."
  - q: "How should an enterprise measure adoption of an AI service?"
    a: "By completed work. Request volume is inflated by AI clients that re-read the tool list, so successful tool calls are a better measure."
burning: "How much authority should an enterprise give an AI system in its first release?"
plot: >-
  This is the architecture behind the solution on my home page. It became my division’s first Model Context Protocol server released to customers. I’ll take it in the order I’d present it to an architecture board: the business problem, the decisions and what each one cost, governance, the operating model and the outcome.
climax: >-
  **Read access only.** Most of the value was in diagnosis: what happened, why, and what’s out of date. Read access is enough for that. Starting a run or applying a change is much riskier and needs an approval flow, so we ruled both out of the first version. Write access can be added later, one action at a time, with a person approving each one. I’d follow the same order for any AI system connected to a critical platform.
---

*Figures shown as \*\*\* are internal to the organisation, so I’ve left them out.*

## The business problem

Large banks want their engineers to use AI safely and at scale. Much of the value comes from connecting AI assistants to the platforms that run the business. Those platforms also hold sensitive data and control live systems. The Model Context Protocol (MCP) is the open standard for making these connections, but it doesn’t make them safe on its own. [Guidance from the US National Security Agency](https://www.nsa.gov/Portals/75/documents/Cybersecurity/CSI_MCP_SECURITY.pdf) says that MCP security depends heavily on how carefully each server is built. Without a shared approach, each team has to work out identity, data protection and audit for itself.

Terraform Enterprise was a good place to solve this. It’s a shared platform for provisioning infrastructure, and it handles \*\*\* runs a day. Engineers often needed the platform team to explain a failed run or a policy check, or to find drift, idle workspaces and outdated versions. Many of those questions became tickets, which slowed engineers down and took up the support team’s time.

The architecture had three requirements:

- **Safe access:** Terraform logs can contain secrets, and write access could change live infrastructure, so both had to be dealt with in the design.
- **Approval:** security and AI governance reviewers had to be able to check the controls and approve them for production.
- **Reuse:** other platforms have a similar problem. When an automated build check fails, the pipeline stops, and someone has to open a link and read through the error by hand. So the approach had to work beyond Terraform. It also had to work for AI clients the bank might adopt later.

## The solution: one governed access layer

The solution is a central, read-only server, written in Python, that speaks **MCP**, so AI applications can discover its tools and call them. Engineers ask in plain language, from the tools they already use, and see only what their own access allows.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 300" role="img" aria-label="Three groups of AI clients, coding assistants, command line tools and custom agents, find the server through an MCP registry and then call it. The server offers 24 read-only tools and 32 prompts, and reads from Terraform Enterprise." xmlns="http://www.w3.org/2000/svg"><defs><marker id="em-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="10" y="96" width="210" height="54" rx="12"/><text x="115" y="119" class="sd-t">Coding assistants</text><text x="115" y="137" class="sd-s">in the code editor</text></g>
<g class="sd-n sd-client"><rect x="10" y="164" width="210" height="54" rx="12"/><text x="115" y="187" class="sd-t">Command line tools</text><text x="115" y="205" class="sd-s">in the terminal</text></g>
<g class="sd-n sd-client"><rect x="10" y="232" width="210" height="54" rx="12"/><text x="115" y="255" class="sd-t">Custom agents</text><text x="115" y="273" class="sd-s">built in-house</text></g>
<g class="sd-n sd-store"><rect x="290" y="14" width="190" height="54" rx="12"/><text x="385" y="37" class="sd-t">MCP registry</text><text x="385" y="55" class="sd-s">which servers exist?</text></g>
<g class="sd-n sd-edge"><rect x="290" y="156" width="190" height="70" rx="12"/><text x="385" y="186" class="sd-t">MCP server</text><text x="385" y="205" class="sd-s">24 tools, 32 prompts</text></g>
<g class="sd-n sd-ext"><rect x="570" y="156" width="140" height="70" rx="12"/><text x="640" y="186" class="sd-t">Terraform</text><text x="640" y="204" class="sd-t">Enterprise</text></g>
<path class="sd-e sd-dash" d="M115,96 V41 H288" marker-end="url(#em-a)"/><text x="126" y="33" class="sd-el">1 discover</text>
<path class="sd-e" d="M220,123 H252 V191 H288" marker-end="url(#em-a)"/><path class="sd-e" d="M220,191 H288" marker-end="url(#em-a)"/><path class="sd-e" d="M220,259 H252 V191"/>
<text x="260" y="146" class="sd-el">2 call</text>
<path class="sd-e" d="M480,191 H568" marker-end="url(#em-a)"/><text x="525" y="181" class="sd-el" text-anchor="middle">read only</text>
</svg><figcaption>One governed access layer, reused by every AI client in the organisation.</figcaption></figure>

It exposes **24 read-only tools and 32 shared prompts**. The tools cover workspaces, runs, plan and apply logs, policy checks, projects and the private module registry. The prompts capture how an experienced engineer would approach a common task.

The server is listed in an MCP registry, which acts as a directory. Coding assistants, command line tools and custom agentic systems can discover its tools and call them straight away. For the enterprise, this means that **the platform is integrated once, and a new AI client can use it without another integration project.**

<details class="fm-q"><summary>Terraform Enterprise already has an API. What does MCP add?</summary><div><p>An API serves programs whose authors have read its documentation. An AI client needs capabilities described clearly enough for a model to choose between them, and prompts that show how to combine them. MCP provides both in one standard form for every client.</p></div></details>

## The architecture decisions, and what each one cost

Five decisions shaped the solution: an open protocol, a central service, read-only access first, the engineer’s own identity on every call, and two active regions. Each one has a downside, and I’d expect an architecture board to ask about it.

| Decision | Why I favour it | What it costs |
|---|---|---|
| Open protocol over a plugin for each tool | One integration serves every client, with no tie to one AI vendor | A standard that’s still moving |
| Central service over local copies | One place for identity, audit and upgrades | A service to run and keep available |
| Read-only first | Useful early, with lower risk | Engineers still make the change themselves |
| The engineer’s identity over a shared account | Existing entitlements hold, and every call is traceable | More work in authentication |
| Two active regions over a standby | Both regions are in use every day | Higher running cost |

The first two are about control. With an open protocol, the organisation isn’t tied to one AI client. With a central service, a control can be updated in one place instead of on every laptop.

The third and fourth limit the risk. None of the tools can write, whatever the model does. Each request carries the engineer’s own identity, so the access rights the organisation has already approved still apply.

The fifth is about resilience, which I cover below.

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
- **Could it harm the platform?** Rate limits and circuit breakers protect it from AI clients that loop or retry.
- **Could it expose a secret?** Secrets are redacted before any output reaches the model.
- **Can we account for it afterwards?** Every request is audited.

I took the solution through AI governance, safety and security reviews, and it was approved for production. My advice is to give reviewers controls they can check for themselves, such as a tool list with no write actions in it. I’ve written more on this in [governing what has no precedent](/stories/architecture-governance-without-precedent/).

## The operating model

Running the service comes down to four things.

**Resilience.** The server runs in containers in the cloud, active-active across two regions.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 190" role="img" aria-label="DNS routing sends requests to two cloud regions. Each runs the MCP server in containers behind load balancers, and both serve traffic all the time." xmlns="http://www.w3.org/2000/svg"><defs><marker id="er-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="10" y="68" width="120" height="54" rx="12"/><text x="70" y="100" class="sd-t">AI clients</text></g>
<g class="sd-n sd-store"><rect x="176" y="68" width="124" height="54" rx="12"/><text x="238" y="91" class="sd-t">DNS routing</text><text x="238" y="109" class="sd-s">picks a region</text></g>
<g class="sd-n sd-edge"><rect x="380" y="14" width="330" height="62" rx="12"/><text x="545" y="40" class="sd-t">Region A, serving</text><text x="545" y="59" class="sd-s">load balancers, MCP server in containers</text></g>
<g class="sd-n sd-edge"><rect x="380" y="114" width="330" height="62" rx="12"/><text x="545" y="140" class="sd-t">Region B, serving</text><text x="545" y="159" class="sd-s">load balancers, MCP server in containers</text></g>
<path class="sd-e" d="M130,95 H174" marker-end="url(#er-a)"/><path class="sd-e" d="M300,95 H340 V45 H378" marker-end="url(#er-a)"/><path class="sd-e" d="M340,95 V145 H378" marker-end="url(#er-a)"/>
</svg><figcaption>Both regions carry live traffic all the time.</figcaption></figure>

A standby region costs less, but you only find out whether it works when you need it.

**Repeatable delivery.** The infrastructure is code: \*\*\* layered Terraform workspaces, delivered through one pipeline.

**Managed change.** The protocol is young and its software kit moves quickly. Before a major upgrade was released, the new version was checked against a recorded baseline of the old one.

**Measuring use.** Dashboards support operations. For adoption, the measure is successful tool calls. AI clients re-read the list of tools again and again, so the total number of requests overstates real use. I cover what to measure to protect the platform in the next section.

<details class="fm-q"><summary>What would have to be true before adding write actions?</summary><div><p>I’d want explicit human approval on each action, the same identity and audit model as today, and evaluations that show how reliably assistants choose the right tool. Then I’d start with the action that’s easiest to reverse.</p></div></details>

## Measuring use and spotting misuse

Every request carries an engineer’s identity, so traffic can be studied user by user. These are the main things I’d check:

- **Request rate:** how many requests each user sends per second.
- **Heaviest users:** who sends the most traffic, and whether their work explains it.
- **Bursts:** sudden jumps in traffic, and whether they pass or keep going.
- **Organic or automated traffic:** people ask, pause and follow up. A script or a looping agent calls at a steady pace, repeats itself and doesn’t stop for the night.
- **Anomalies:** behaviour that doesn’t match a user’s own history.
- **Response codes:** 2XX means the request worked. A rise in 403 means someone is being refused access, and 429 means the rate limit is holding a client back.

A high count isn’t proof of an attack. It could be an AI client stuck in a retry loop, or an unregistered automation. The first step is to find out which.

### What it looks like on a dashboard

This is one day of made-up traffic from 60 users, with the charts I’d want on the first screen.

{% include sample-mcp-dashboard.html %}

Three users stand out in this sample, each for a different reason:

- **user-08 is loud.** At 14:05 it jumps to about 50 requests a minute and stays there for 45 minutes. The rate limit refuses 814 of them. It keeps asking about the same workspace, so it looks like a client stuck in a retry loop.
- **user-17 is quiet.** It sends three requests a minute, well under the limit, so a rate limit alert would never fire. But it arrives at 02:00 from a new client, tries 91 different workspaces and is refused 173 times. I’d investigate this one first.
- **user-31 never sleeps.** It calls every ten minutes, day and night, so it’s a script. It may be harmless, but it needs a known owner.

Request volume would have pointed me at user-08. The bigger risk is user-17, and it only shows up when reach, refusals and time of day are read together.

### How I’d identify an attacker

A stolen account arrives with a valid sign-in. So does a Trojan horse, which here means a trusted AI client, extension or package that hides harmful behaviour. An assistant can also be hijacked by instructions hidden in the text it reads. In all three cases the sign-in looks normal, so I’d look at the behaviour that follows:

- The user reads across many workspaces they have never opened before.
- Access refusals rise, as if someone is testing what they can reach.
- A new client or location appears, and the pattern of calls changes with it.
- Calls run in a fixed order at machine speed, with no question from a person behind them.
- Requests focus on logs and settings where secrets might be found.

One of these signals has an innocent explanation most of the time. Several together need a person to investigate.

### How I’d stop them

1. **Slow it down.** Rate limits hold back one user’s traffic without affecting everyone else.
2. **Check the person.** Ask for a fresh sign-in, and contact the engineer another way.
3. **Cut it off.** End the sessions, revoke the tokens and block the client.
4. **Trace it.** Use the audit trail to see what was read, and replace any secret that may have been exposed.
5. **Close the gap.** Remove the harmful client or package, and add the pattern to the alerts.

Read-only access limits the harm throughout. An attacker might read what that engineer can read, but has no tool for changing infrastructure.

## The outcome

The solution was piloted with about 50 engineers across 5 teams, and it’s now in production.

- **Faster diagnosis:** engineers find out why a run failed in seconds, without a platform ticket.
- **Self-service insight:** they can see policy failures, drift, idle cost and outdated versions for themselves.
- **A reusable pattern:** it was the division’s first MCP server released to customers, so its decisions and controls can be reused for other platforms.

## My role

- **Direction:** led the design and build, and stayed hands-on in both the architecture and the code.
- **Architecture:** created the architecture diagrams and decision records, including the read-only, per-user access model and the active-active design.
- **Governance:** took the design through architecture and security approval.

**Technology:** Python, MCP, Terraform Enterprise, cloud containers, load balancing, DNS routing and observability dashboards.

The engineering detail, with the trade-offs and design review questions, is in the [Field Manual](/field-manual/mcp-server-design/).

## Where this applies next

Build and deployment pipelines are a natural next step. An engineer could ask why a build check failed and get the reason, without opening the link and searching the log.

The same approach would work for other platforms that hold useful information but are risky to change. Use an open protocol, keep the person’s own identity on every request, and put the controls in one place. The question I’d settle first is how much access to give.
