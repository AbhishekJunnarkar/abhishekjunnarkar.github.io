---
title: "TOGAF with Agile, DevOps and AI: How Much Architecture Is Enough?"
subtitle: "Sizing architecture to the decision, and keeping it effective when delivery speeds up."
date: 2026-12-31
series: enterprise-architecture
tags: ["TOGAF", "Enterprise architecture", "Architecture", "Agile", "DevOps", "AI governance"]
description: "An enterprise architect's view on combining TOGAF with Agile, DevOps and AI: minimum viable architecture, ADM sprints, policy as code, and architecture that AI agents can follow."
full_text: true
hook: >-
  The Terraform platform I work alongside handles a very large number of runs a day. No architecture review could look at a meaningful share of them, and across the industry AI agents are beginning to propose changes too. Yet that platform sits inside a regulated bank, where every one of those changes has to respect the architecture. Somewhere between reviewing everything and reviewing nothing there’s a right amount, and it isn’t the same for every decision.
questions:
  - q: "How does the ADM fit with two-week sprints?"
    a: "The Open Group’s own guidance is to set direction in a short opening sprint, then take a thin slice through the phases in each one that follows, planning only the next in detail."
  - q: "Which architecture rules should become automated checks?"
    a: "Those that can be stated precisely and evaluated from the change itself. Rules that depend on context or intent stay with people, who then have the time to consider them."
  - q: "What does AI change for enterprise architecture?"
    a: "It adds a new reader. Principles have to be explicit enough for an agent to apply, and the limits that matter most have to be enforced by the platform."
burning: "As agents learn to describe, generate and check architecture, what remains distinctly the architect’s?"
plot: >-
  I don’t see TOGAF and fast delivery as opposites. They answer different questions. I’ll set out how I size architecture to a decision, then apply that to Agile teams, to delivery pipelines and to AI agents, with examples from the platforms I’ve helped to build.
climax: >-
  **Accountability for the trade-off.** An agent can lay out the options, model the costs and confirm that a design follows the rules. It can’t stand behind a choice that favours one stakeholder over another, explain it to the one who lost, and still be there when the consequences arrive. As the analysis gets cheaper, that becomes a larger part of the role. So my answer to “how much architecture is enough?” is this: enough that every decision which is hard to reverse has a person who understood it and will answer for it.
---

## Sizing architecture to the decision

I start with two questions about any decision. How costly is it to reverse? And how far does it reach across the organisation? Together they give a reasonable first estimate of the attention it deserves.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 280" role="img" aria-label="A grid of decisions by cost of reversal and organisational reach. Reversible and local: the team decides. Reversible and broad: a default with variation. Costly and local: peer challenge and a record. Costly and broad: enterprise architecture." xmlns="http://www.w3.org/2000/svg"><defs><marker id="gr-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-store"><rect x="150" y="20" width="260" height="96" rx="12"/><text x="280" y="64" class="sd-t">Reversible and broad</text><text x="280" y="81" class="sd-s">default, with variation</text></g>
<g class="sd-n sd-guard"><rect x="430" y="20" width="260" height="96" rx="12"/><text x="560" y="64" class="sd-t">Costly and broad</text><text x="560" y="81" class="sd-s">enterprise architecture</text></g>
<g class="sd-n sd-ext"><rect x="150" y="130" width="260" height="96" rx="12"/><text x="280" y="174" class="sd-t">Reversible and local</text><text x="280" y="191" class="sd-s">the team decides</text></g>
<g class="sd-n sd-client"><rect x="430" y="130" width="260" height="96" rx="12"/><text x="560" y="174" class="sd-t">Costly and local</text><text x="560" y="191" class="sd-s">peer challenge, record</text></g>
<path class="sd-e" d="M130,226 V20" marker-end="url(#gr-a)"/>
<path class="sd-e" d="M150,246 H690" marker-end="url(#gr-a)"/>
<text x="116" y="123" class="sd-s" transform="rotate(-90 116 123)">reach across the organisation</text>
<text x="420" y="268" class="sd-s">cost of reversing the decision</text>
</svg><figcaption>Two questions give a first estimate of how much architecture a decision deserves.</figcaption></figure>

- **Reversible and local:** the team decides. Library choices and internal structure belong here.
- **Reversible and broad:** set a sensible default and allow variation. Logging formats are typical.
- **Costly and local:** ask for peer challenge and a decision record. A choice of data store is a common example.
- **Costly and broad:** this is enterprise architecture. Identity models, shared data definitions, trust boundaries and integration standards all sit here.

The ADM is designed for the last group. Applied to the first, it creates delay. Left out of the last, it creates the kind of inconsistency that takes years to unwind. Most of the debate about whether TOGAF is heavy comes down to which quadrant somebody has in mind.

<details class="fm-q"><summary>How do I judge reversibility in practice?</summary><div><p>I ask what would have to change a year from now. If the answer stays within one codebase, the decision is reversible. Once it includes other teams’ data, contractual terms, customer commitments or evidence given to a regulator, I treat it as costly, however small the technical change looks.</p></div></details>

## Agile: a thin slice through the phases

The Open Group publishes guidance on [applying the ADM in sprints](https://pubs.opengroup.org/togaf-standard/guides/agile-sprints.html), and it matches how I prefer to work. An opening sprint sets the vision and the main choices. Each later sprint takes a slice through the phases it needs, and ends with something that can be demonstrated. Only the next sprint is planned in detail.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 186" role="img" aria-label="An opening sprint sets vision and main choices. Sprints one to three each take a thin slice through phases A to F. Later sprints stay in outline. Lessons flow back to the architecture, and governance runs throughout." xmlns="http://www.w3.org/2000/svg"><defs><marker id="sp-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-guard"><rect x="10" y="60" width="150" height="62" rx="12"/><text x="85" y="87" class="sd-t">Opening sprint</text><text x="85" y="104" class="sd-s">vision, main choices</text></g>
<g class="sd-n sd-store"><rect x="200" y="60" width="120" height="62" rx="12"/><text x="260" y="87" class="sd-t">Sprint 1</text><text x="260" y="104" class="sd-s">thin slice, A to F</text></g>
<path class="sd-e" d="M160,91 H198" marker-end="url(#sp-a)"/>
<g class="sd-n sd-store"><rect x="340" y="60" width="120" height="62" rx="12"/><text x="400" y="87" class="sd-t">Sprint 2</text><text x="400" y="104" class="sd-s">thin slice, A to F</text></g>
<path class="sd-e" d="M320,91 H338" marker-end="url(#sp-a)"/>
<g class="sd-n sd-store"><rect x="480" y="60" width="120" height="62" rx="12"/><text x="540" y="87" class="sd-t">Sprint 3</text><text x="540" y="104" class="sd-s">thin slice, A to F</text></g>
<path class="sd-e" d="M460,91 H478" marker-end="url(#sp-a)"/>
<g class="sd-n sd-ext"><rect x="620" y="60" width="90" height="62" rx="12"/><text x="665" y="87" class="sd-t">Later</text><text x="665" y="104" class="sd-s">in outline</text></g>
<path class="sd-e" d="M600,91 H618" marker-end="url(#sp-a)"/>
<path class="sd-e sd-dash" d="M540,60 V26 H85 V58" marker-end="url(#sp-a)"/>
<text x="312" y="18" class="sd-s">what delivery teaches updates the architecture</text>
<path class="sd-e" d="M20,150 H700"/>
<text x="360" y="172" class="sd-s">governance and change management run throughout</text>
</svg><figcaption>The ADM in sprints. Direction flows down, and what is learned flows back up.</figcaption></figure>

The central idea is the **minimum viable architecture**: the least that’s realisable and still adds business value. I test it with one question. If this element were left out, would two teams make incompatible choices that are costly to reverse? If not, it can wait.

Feedback matters as much as direction. The companion guide on [enterprise agility](https://pubs.opengroup.org/togaf-standard/guides/enabling-enterprise-agility) describes strategic, segment and capability levels, with lessons from each increment flowing back up. I put weight on that upward flow. An architecture that has learned nothing from six months of delivery isn’t stable. It’s probably no longer being used.

<details class="fm-q"><summary>What is the architect’s role alongside an Agile team?</summary><div><p>To keep the runway ahead of the team: the interfaces, constraints and decisions that the next few increments will depend on. I like to join planning and retrospectives more than formal reviews, since that’s where assumptions come up while they’re still easy to change.</p></div></details>

## DevOps: architecture as part of the path

At high volume, architecture has to be present in the delivery path itself. I divide its rules in two.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 216" role="img" aria-label="Architecture rules split in two. Rules that can be stated precisely become policy as code and check every change. Rules that need context stay with people, who review significant decisions." xmlns="http://www.w3.org/2000/svg"><defs><marker id="pi-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-edge"><rect x="10" y="80" width="120" height="56" rx="12"/><text x="70" y="113" class="sd-t">Rule</text></g>
<g class="sd-n sd-store"><rect x="210" y="20" width="210" height="56" rx="12"/><text x="315" y="44" class="sd-t">Stated precisely</text><text x="315" y="61" class="sd-s">policy as code</text></g>
<g class="sd-n sd-guard"><rect x="210" y="140" width="210" height="56" rx="12"/><text x="315" y="164" class="sd-t">Needs context</text><text x="315" y="181" class="sd-s">people decide</text></g>
<path class="sd-e" d="M130,108 H170 V48 H208" marker-end="url(#pi-a)"/>
<path class="sd-e" d="M170,108 V168 H208" marker-end="url(#pi-a)"/>
<g class="sd-n sd-client"><rect x="500" y="20" width="210" height="56" rx="12"/><text x="605" y="44" class="sd-t">Every change</text><text x="605" y="61" class="sd-s">checked in the pipeline</text></g>
<g class="sd-n sd-client"><rect x="500" y="140" width="210" height="56" rx="12"/><text x="605" y="164" class="sd-t">Significant decisions</text><text x="605" y="181" class="sd-s">reviewed and recorded</text></g>
<path class="sd-e" d="M420,48 H498" marker-end="url(#pi-a)"/>
<path class="sd-e" d="M420,168 H498" marker-end="url(#pi-a)"/>
</svg><figcaption>Automating the first group is what makes time for the second.</figcaption></figure>

**Rules that can be stated precisely** become policy as code. Encryption, approved regions, mandatory ownership and network exposure can all be evaluated on every change. The best checks explain themselves, naming the principle behind them and the approved alternative.

**Rules that need context** stay with people. Whether two domains should share a data store is a question about organisation and risk, and it deserves a proper conversation. Automating the first group is what makes time for the second.

There’s a third option that I value even more, which is to make the right design the easiest one to use. On [the migration platform](/field-manual/cdc-database-migration/), reusable Terraform golden paths and an orchestrated workflow carried the architecture inside them. Teams chose the path because it was quicker, with provisioning time down by \*\*\*%, and conformance came with it. In TOGAF terms, much of Phase G had been moved to the start.

<details class="fm-q"><summary>How do I keep automated policy trusted?</summary><div><p>By treating it as a product. New policies run in advisory mode first, each one has an owner and a stated reason, and there’s a clear route to a time-bound exception. I also review which policies block most often. A frequent failure may point to a gap in the guidance and not in the teams.</p></div></details>

## AI agents: a new reader for the architecture

Agents raise the volume of change, which I’ve explored for [Terraform platforms](/stories/terraform-at-ai-speed-when-agents-multiply-runs/). For the architecture practice, I see three shifts.

**Principles need to be explicit.** Experienced engineers fill gaps in a standard with judgement and institutional memory. An agent works from what it’s given. Writing principles precisely enough for an agent, each with its rationale and its implications, tends to improve them for people as well.

**Critical limits need enforcement.** Guidance influences an agent’s behaviour but doesn’t guarantee it. For anything that must never happen, I rely on permissions and platform controls. The [MCP server](/field-manual/mcp-server-design/) I worked on follows that rule. Its tools are read-only, each call runs under the engineer’s own entitlements, and limits protect the platform behind it. I’ve written more about [guardrails for agents](/stories/ai-agent-guardrails-what-stops-an-agent/) separately.

**Architecture work itself gets faster.** Drafting a baseline from existing systems, listing candidate gaps, comparing options and preparing decision records are all good uses of a capable model. I validate the baseline against the real estate with particular care, because every later phase inherits its errors.

<details class="fm-q"><summary>How far can AI support an architecture review?</summary><div><p>Quite far, with the roles kept separate. I built a review plugin for agentic projects on this pattern: a deterministic scanner finds candidates against a rule catalogue, the model confirms them in context, and fixes are applied only after a person approves. Each part does what it’s reliable at.</p></div></details>

## A lean ADM, phase by phase

This is roughly how I’d tailor the method for a product-aligned organisation with mature pipelines:

- **Preliminary:** a small set of principles, each with a rationale and implications, plus agreed decision rights.
- **Phase A:** the target capability, the scope and an accountable sponsor.
- **Phases B to D:** shared definitions, trust boundaries, ownership of data, and the decisions that are costly to reverse.
- **Phases E and F:** the next transition state in detail, and later ones in outline.
- **Phase G:** golden paths and policy as code, with reviews reserved for judgement.
- **Phase H:** a regular review of dispensations, policy failures and what delivery has taught us.

In a regulated setting I’d keep the same shape and strengthen the evidence. The decisions don’t multiply. The record of how they were made has to be complete.

## Signals that the balance is right

- Teams can name the few architectural constraints that apply to them.
- Routine changes proceed without waiting for an architect.
- Costly decisions are visible before they’re made.
- The architecture has changed this year because of something learned in delivery.

When all four are true, I’d leave the process alone.

*TOGAF is a registered trademark of The Open Group. The diagrams are my own, and this article isn’t affiliated with The Open Group. Views are my own.*
