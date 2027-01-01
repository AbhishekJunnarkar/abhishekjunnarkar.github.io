---
title: "Architecture Governance: How Do You Govern What Has No Precedent?"
subtitle: "Decision rights, architecture contracts, conformance and decision records, seen through an AI platform service."
date: 2026-12-31
series: enterprise-architecture
tags: ["TOGAF", "Enterprise architecture", "Architecture", "Governance", "AI governance"]
description: "An enterprise architect's view of TOGAF governance: decision rights, architecture contracts, the six conformance levels, time-bound dispensations and decision records, applied to an MCP server."
full_text: true
hook: >-
  Architecture governance works best when there’s something to compare against: a standard, a reference architecture, a similar system approved last year. Now take a service that lets AI assistants question a platform handling a very large number of Terraform runs a day. It was the first of its kind that my division released to customers, built on a protocol that was still changing. There was no earlier example to point to. It still had to be governed, and it still had to ship.
questions:
  - q: "Which decisions belong with an architecture board?"
    a: "Those that are costly to reverse and that reach beyond one team. Published standards and local judgement can carry the rest, which keeps the board’s attention for the choices that need it."
  - q: "How should an exception to a standard be handled?"
    a: "As a time-bound dispensation with an owner, a reason and an exit. If the same exception keeps returning, the standard itself is due for review."
  - q: "What belongs in a decision record?"
    a: "The context, the decision and the consequences, including the unwelcome ones. A future architect needs to know what was given up as much as what was chosen."
burning: "When there’s no precedent, what allows a governance body to say yes with confidence?"
plot: >-
  I’ve been on the presenting side of that table, taking an MCP server and other agentic systems through AI governance, safety and security reviews at a bank. I’ll use that experience to work through the parts of TOGAF governance I rely on most, and how I adapt them when the technology is new.
climax: >-
  **Constraints that it can verify for itself.** Precedent is a shortcut to trust. When it isn’t there, assurances don’t replace it, because they ask the reviewers to trust the team. A constraint asks them only to check the design. “The assistant will be used responsibly” is an assurance. “No tool in this service can write” is a constraint, and anyone can confirm it. The architect’s contribution to a new technology is to turn as many of the first kind as possible into the second. That’s also how a precedent gets made for whoever comes next.
---

## Governance as a system of decision rights

TOGAF defines architecture governance as [monitoring and directing architecture-related work](https://pubs.opengroup.org/togaf-standard/introduction/chap04.html) so that it delivers the intended outcomes and follows the agreed principles, standards and roadmaps. It’s most visible in Phase G, but it depends on something settled much earlier: who has the right to decide what.

I design this in three tiers.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 184" role="img" aria-label="Three tiers of decision rights. Reversible, local choices sit within the team. Recurring questions are settled by a published standard. Costly, broad or precedent-setting choices go to the board." xmlns="http://www.w3.org/2000/svg"><defs><marker id="dr-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-store"><rect x="10" y="40" width="220" height="58" rx="12"/><text x="120" y="65" class="sd-t">Within the team</text><text x="120" y="82" class="sd-s">reversible and local</text></g>
<g class="sd-n sd-client"><rect x="250" y="40" width="220" height="58" rx="12"/><text x="360" y="65" class="sd-t">By published standard</text><text x="360" y="82" class="sd-s">recurring questions</text></g>
<g class="sd-n sd-guard"><rect x="490" y="40" width="220" height="58" rx="12"/><text x="600" y="65" class="sd-t">At the board</text><text x="600" y="82" class="sd-s">costly, broad, precedent</text></g>
<text x="120" y="124" class="sd-s">peer review</text>
<text x="360" y="124" class="sd-s">follow it and proceed</text>
<text x="600" y="124" class="sd-s">trade-offs, on the record</text>
<path class="sd-e" d="M20,152 H700" marker-end="url(#dr-a)"/>
<text x="110" y="172" class="sd-s">lighter process</text>
<text x="620" y="172" class="sd-s">fuller process</text>
</svg><figcaption>Decision rights in three tiers. The middle tier is where an architecture practice gains its scale.</figcaption></figure>

**Within the team** sit the choices that are reversible and local. They need a sound engineering culture and no approval.

**By published standard** sit the questions that recur. The architecture function has already made the decision, and a team that follows the standard can proceed. An architect handles variations directly. This tier should carry most of the volume, and its health is a good measure of the architecture practice.

**At the board** sit the choices that are costly to reverse, that cross organisational boundaries, or that set a precedent.

There’s evidence for keeping the top tier narrow. DORA’s research on software delivery found that approval by an external body, such as a change advisory board, [slows delivery and shows no link to lower change failure rates](https://dora.dev/capabilities/streamlining-change-approval/). It recommends peer review and automation for routine change, and a more strategic role for the board. The research concerns change approval and not architecture as such, but I find that the conclusion carries across well.

<details class="fm-q"><summary>Who should sit on an architecture board?</summary><div><p>I look for four perspectives: the owner of the business outcome, risk and security, operations, and architecture. The mix matters because the board’s real subject is trade-offs between those perspectives. It also needs enough authority to commit to an outcome, or its decisions will be taken again somewhere else.</p></div></details>

## The architecture contract sets the terms early

An architecture contract is [an agreement between development partners and sponsors on deliverables, quality and fitness for purpose](https://pubs.opengroup.org/pocket-guides/togaf-pocket-guide/main/chap07.html). I treat it as the most practical document in Phase G, and I like it short.

Written as a contract, the main terms of the [MCP server](/field-manual/mcp-server-design/) would read like this:

- **Purpose.** Engineers can diagnose failed runs, policy failures, drift and idle cost through their own AI assistant, without raising a ticket.
- **Boundaries.** Every tool is read-only. Every request carries the engineer’s own identity and entitlements.
- **Quality.** Two active regions. Rate limits and circuit breakers, so that the platform behind it doesn’t notice the traffic.
- **Evidence.** Secrets are redacted before output reaches a model, and a full audit trail shows who asked for what.
- **Return conditions.** Any proposal to add write access comes back for a new decision.

The last clause deserves more use than it gets. It states in advance which change would invalidate the approval. The team can then move quickly inside the boundary, and the reviewers know what they haven’t agreed to.

## Conformance is a scale

Phase G includes compliance reviews, and TOGAF’s terminology is more precise than a pass or fail. It distinguishes six levels, based on how much of the specification was implemented and whether that was done in accordance with it.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 272" role="img" aria-label="The six conformance levels compared by how much of the specification is implemented, whether it is as specified, and whether there are extra features. The list below describes each one." xmlns="http://www.w3.org/2000/svg"><defs><marker id="lv-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<text x="290" y="28" class="sd-s">Specification implemented</text>
<text x="465" y="28" class="sd-s">As specified</text>
<text x="620" y="28" class="sd-s">Extra features</text>
<text x="170" y="61" class="sd-t" style="text-anchor:end">Irrelevant</text><rect x="200" y="48" width="180" height="18" rx="6" fill="none" stroke="#a6b0c3"/>
<text x="465" y="61" class="sd-s">not applicable</text><text x="620" y="61" class="sd-s">not applicable</text>
<text x="170" y="97" class="sd-t" style="text-anchor:end">Consistent</text><rect x="200" y="84" width="180" height="18" rx="6" fill="none" stroke="#a6b0c3"/>
<rect x="200" y="84" width="105" height="18" rx="6" fill="#a9d9c1" stroke="#3fa576"/>
<text x="465" y="97" class="sd-s">yes</text><text x="620" y="97" class="sd-s">yes</text>
<text x="170" y="133" class="sd-t" style="text-anchor:end">Compliant</text><rect x="200" y="120" width="180" height="18" rx="6" fill="none" stroke="#a6b0c3"/>
<rect x="200" y="120" width="105" height="18" rx="6" fill="#a9d9c1" stroke="#3fa576"/>
<text x="465" y="133" class="sd-s">yes</text><text x="620" y="133" class="sd-s">none</text>
<text x="170" y="169" class="sd-t" style="text-anchor:end">Conformant</text><rect x="200" y="156" width="180" height="18" rx="6" fill="none" stroke="#a6b0c3"/>
<rect x="200" y="156" width="180" height="18" rx="6" fill="#a9d9c1" stroke="#3fa576"/>
<text x="465" y="169" class="sd-s">yes</text><text x="620" y="169" class="sd-s">yes</text>
<text x="170" y="205" class="sd-t" style="text-anchor:end">Fully conformant</text><rect x="200" y="192" width="180" height="18" rx="6" fill="none" stroke="#a6b0c3"/>
<rect x="200" y="192" width="180" height="18" rx="6" fill="#a9d9c1" stroke="#3fa576"/>
<text x="465" y="205" class="sd-s">yes</text><text x="620" y="205" class="sd-s">none</text>
<text x="170" y="241" class="sd-t" style="text-anchor:end">Non-conformant</text><rect x="200" y="228" width="180" height="18" rx="6" fill="none" stroke="#a6b0c3"/>
<rect x="200" y="228" width="105" height="18" rx="6" fill="#f3b9b4" stroke="#e0675f"/>
<text x="465" y="241" class="sd-s">not in full</text><text x="620" y="241" class="sd-s">possible</text>
</svg><figcaption>Six levels of conformance. The bar shows how much of the specification has been implemented.</figcaption></figure>

- **Irrelevant:** the implementation shares nothing with the specification.
- **Consistent:** some features match, some are missing, and others aren’t covered by the specification.
- **Compliant:** not everything specified has been implemented, but all that has been is in accordance with it.
- **Conformant:** everything specified is implemented in accordance with it, along with additional features.
- **Fully conformant:** specification and implementation match exactly.
- **Non-conformant:** something specified has been implemented in a way that departs from it.

I use the scale mainly for the conversations it opens. “Compliant” is a healthy status for a system midway through its roadmap. “Conformant” invites a useful question: are those additional features a risk, or has the delivery team found something the architecture should adopt?

<details class="fm-q"><summary>When is the right time for a compliance review?</summary><div><p>While the design can still absorb the findings. I prefer two light reviews to one thorough one: the first when the main interfaces and trust boundaries are sketched, and the second when there’s working evidence, such as stress-test results. By then the second should hold few surprises.</p></div></details>

## Dispensations that end

Any architecture in use will meet a legitimate need it didn’t foresee. There are three sound responses, and the choice between them belongs to the stakeholders, with the architect advising.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 226" role="img" aria-label="When a need departs from the standard, there are three responses: conform, grant a time-bound dispensation, or revise the standard. A dispensation is reviewed at its end date and resolves into one of the other two." xmlns="http://www.w3.org/2000/svg"><defs><marker id="ex-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-edge"><rect x="10" y="85" width="160" height="54" rx="12"/><text x="90" y="108" class="sd-t">Need departs</text><text x="90" y="125" class="sd-s">from the standard</text></g>
<g class="sd-n sd-store"><rect x="270" y="10" width="200" height="54" rx="12"/><text x="370" y="33" class="sd-t">Conform</text><text x="370" y="50" class="sd-s">help the team comply</text></g>
<g class="sd-n sd-client"><rect x="270" y="85" width="200" height="54" rx="12"/><text x="370" y="108" class="sd-t">Dispensation</text><text x="370" y="125" class="sd-s">owner, reason, end date</text></g>
<g class="sd-n sd-guard"><rect x="270" y="160" width="200" height="54" rx="12"/><text x="370" y="183" class="sd-t">Revise the standard</text><text x="370" y="200" class="sd-s">it no longer fits</text></g>
<path class="sd-e" d="M170,112 H268" marker-end="url(#ex-a)"/>
<path class="sd-e" d="M170,112 H220 V37 H268" marker-end="url(#ex-a)"/>
<path class="sd-e" d="M220,112 V187 H268" marker-end="url(#ex-a)"/>
<g class="sd-n sd-ext"><rect x="550" y="85" width="160" height="54" rx="12"/><text x="630" y="108" class="sd-t">Review</text><text x="630" y="125" class="sd-s">at the end date</text></g>
<path class="sd-e" d="M470,112 H548" marker-end="url(#ex-a)"/>
<path class="sd-e sd-dash" d="M630,85 V37 H472" marker-end="url(#ex-a)"/>
<path class="sd-e sd-dash" d="M630,139 V187 H472" marker-end="url(#ex-a)"/>
</svg><figcaption>A dispensation is a temporary state. At its end date it resolves into conformance or a better standard.</figcaption></figure>

The Open Group’s practitioner guidance is clear that [relief has to be temporary](https://pubs.opengroup.org/togaf-standard/adm-practitioners/adm-practitioners_15.html). I’d add an observation of my own. A register of dispensations is one of the best sources of architectural insight a company has. One entry describes a project. Several entries against the same standard describe the standard.

## Decision records carry the reasoning

Boards change and people move on. What remains is whatever was written down. For significant decisions I favour the architecture decision record in the form Michael Nygard proposed: [title, context, decision, status and consequences, in a page or two](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions). A reversed decision stays on file, marked as superseded.

The central decision on the MCP server, set out this way, looks like this:

```text
Title:         Release the service with read-only tools
Status:        Accepted
Context:       Most of the value in a platform conversation is diagnosis.
               Write actions carry far more risk and need approval flows.
Decision:      No tool can change infrastructure.
Consequences:  Engineers get value early, and trust can build.
               Starting or changing a run still happens elsewhere.
               Write access would need its own decision and controls.
```

In words: the context is that most of the value lies in diagnosis, while write actions carry more risk. The decision is that no tool can change infrastructure. The consequences run both ways. Engineers get value early, but starting or changing a run still happens somewhere else, and adding it later needs a separate decision. I look at the consequences first when I review a record. If they’re all positive, the analysis isn’t finished.

<details class="fm-q"><summary>How do decision records relate to TOGAF’s own deliverables?</summary><div><p>They complement them. The Architecture Definition Document describes the architecture across its domains and states, and the Architecture Requirements Specification makes it measurable. Decision records explain how it came to be that way. I keep them close to the code, where delivery teams will meet them, and refer to them from the formal documents.</p></div></details>

## Adapting governance to AI

Three adjustments have served me well with agentic systems.

1. **Govern capability before behaviour.** A model’s output varies. Its permissions don’t. Settling what a system is able to do makes the remaining questions about how it behaves much smaller.
2. **Keep a person identifiable.** With per-user sign-in, every call traces back to someone with the right to make it. A shared service account would have been simpler to build and far harder to account for.
3. **Expect the foundations to move.** The protocol’s SDK went through a major version during our work. We proved the new version against a baseline taken before the upgrade. Recording a baseline early turns a future review into a comparison.

## Questions I ask of any governance model

- What proportion of decisions does the published-standard tier carry?
- How long does a team wait between asking a question and getting an answer?
- How many dispensations are open, and how many have passed their end date?
- Can someone who joined this year find out why the last major decision was made?

The answers say more about architecture maturity than the number of standards ever will.

*TOGAF is a registered trademark of The Open Group. The diagrams are my own, and this article isn’t affiliated with The Open Group. Views are my own.*
