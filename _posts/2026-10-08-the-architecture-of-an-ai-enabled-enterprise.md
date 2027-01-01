---
title: "AI Architecture: What Happens When Your Components Stop Being Predictable?"
medium_title: "The Architecture of an AI-Enabled Enterprise"
subtitle: "The architectural question is no longer how to integrate models. It is where judgement is allowed to live, and what it is allowed to touch."
date: 2026-10-08
minutes: 7
series: strategy-and-economics
tags: ["Architecture", "Agentic AI"]
description: "When components stop being predictable, the architectural question becomes where judgement may live and what it may touch. Six boundary questions."
canonical_url: https://medium.com/@realagentic/the-architecture-of-an-ai-enabled-enterprise-7ff254f78b83
medium_url: https://medium.com/@realagentic/the-architecture-of-an-ai-enabled-enterprise-7ff254f78b83
full_text: true
image: https://miro.medium.com/v2/resize:fit:700/0*QwIqAxCSeaCJ_qQv
hook: >-
  Every architecture practice you've ever used rests on one unspoken assumption: components do what they're specified to do. Same input, same output. Failures that are bounded and detectable. What happens when you plug in a component that breaks that promise?
questions:
  - "Why do AI components break architecture's assumptions rather than complicate them?"
  - "Which six boundary questions should you ask?"
burning: "What is the most consequential architectural decision a technology leader can make right now?"
plot: >-
  Integration patterns, testing, change management, failure analysis and capacity planning all assume determinism, with error handling for the exceptions. AI-enabled components are probabilistic by design. The question stops being how to integrate them and becomes where judgement may live and what it may touch.
climax: >-
  **The boundary that decides where AI judgement may act, enforced by architecture, not policy.** Policy is a request; structure is a constraint. In most enterprises that boundary is being set by default, by whoever last wired a model into a process.
---

![](https://miro.medium.com/v2/resize:fit:700/0*QwIqAxCSeaCJ_qQv)

*Photo by [ISHM](https://unsplash.com/@notishmm?utm_source=medium&utm_medium=referral) on [Unsplash](https://unsplash.com/?utm_source=medium&utm_medium=referral)*

## What happens to architecture when components stop being predictable?

Enterprise architecture rests on an assumption so fundamental that it is rarely stated: that components do what they are specified to do. Interfaces have contracts. Given the same input, a service returns the same output. When something fails, it fails in a bounded, detectable way.

Every architectural practice we have inherits from that assumption. Integration patterns, testing strategies, change management, failure analysis, capacity planning — all of it assumes determinism as the baseline, with error handling for the exceptions.

AI-enabled components break the assumption rather than complicating it. The same input may produce different output. There is no contract in the usual sense, only a distribution of plausible behaviours. Failures are frequently invisible, because the system continues returning confident, well-formed, incorrect results.

So the question I find most interesting right now is not how to integrate models into enterprise architecture. It is what architecture becomes when some of its components exercise judgement — and in my view the answer reshapes the discipline more than cloud did.

## Why this matters now

**Enterprises are embedding AI into processes while treating it as an integration concern.** A model behind an API feels like any other service dependency, which invites teams to apply familiar integration patterns. Those patterns assume determinism, so they encode no handling for the failure mode that actually occurs — plausible wrongness. The architecture looks correct and is missing its most important control.

**Agentic patterns changed the blast radius.** A system that produces output for a human to evaluate is contained by that human. A system that calls tools, writes to systems of record and triggers downstream processes is not contained by anything except the permissions it holds and the design of the tools it can reach. Having spent significant time on tool design for agentic systems, I’d say this is the least appreciated architectural shift in the current cycle: the interface you expose to a reasoning system is a control surface, and most enterprises are designing it casually.

**Architectural decisions made now will be expensive to revisit.** Where judgement sits, what it can reach, and how its actions are recorded are foundational properties. Retrofitting boundaries onto a system that was built assuming it could reach everything is substantially harder than designing them in. These decisions are being made this year, frequently by teams without an architectural mandate, and they will constrain the enterprise for a long time.

The security community has reached the same conclusion. The OWASP Top 10 for LLM Applications (2025) ranks prompt injection first, precisely because a model cannot be relied on to keep its own boundaries ([OWASP](https://genai.owasp.org/llm-top-10/)).

## The core idea

**The defining architectural decision in an AI-enabled enterprise is boundary design: where probabilistic judgement is permitted to sit, what it is permitted to reach, and what must remain deterministic because the enterprise cannot tolerate it being otherwise.**

This inverts the instinct the current moment encourages. The interesting question is not where AI can add value — the answer is nearly everywhere, which makes it unhelpful as a guide. The useful question is where the enterprise _requires_ determinism, and therefore where judgement must be excluded by design rather than by policy.

Some things must be deterministic: the calculation of a client’s balance, the enforcement of an entitlement, the content of a regulatory submission, the application of an access control. Not because models would do them badly, but because the enterprise must be able to state exactly what happened and why, and reproduce it on demand. These are properties of the obligation, not of the technology.

Once you have drawn that line, the architecture follows with unusual clarity. Judgement sits outside the deterministic core and interacts with it through narrow, explicit, audited interfaces. The model proposes; the deterministic system validates and decides. Architecturally this is not novel — it is the same containment logic used for any component whose behaviour cannot be fully trusted. What is new is applying it to a component that is _usually right_, because usually-right is precisely the property that erodes discipline.

## The CTAIO perspective

**Strategically**, the architecture determines what the enterprise is able to attempt. An architecture with clean boundaries and well-designed tool interfaces can extend AI into progressively more consequential processes, because each extension is a bounded, reviewable decision. An architecture where a reasoning system has broad reach cannot safely be extended at all — every new use case re-opens the whole risk surface. Boundary design is therefore an optionality decision, not a safety one.

**On technology**, three properties matter more than model selection, which is the decision most enterprises spend the most time on. First, the data layer: what a system can reach, with what lineage and what permission enforcement. Second, the tool surface: for agentic systems, the set of actions available, their granularity, and whether each is read-only or mutating. Third, the evaluation and observability layer: whether you can tell what the system did, why, and whether it is still performing as it did at deployment. Models are increasingly interchangeable. These three are where durable architecture lives.

**On tool design specifically**, a lesson from practice that I think generalises: the description of a capability is part of its interface. A reasoning system selects tools based on how they are described, which means ambiguous or overlapping descriptions produce incorrect selection — a failure mode with no analogue in conventional API design, where the caller is a programmer reading documentation. Separating read operations from write operations, keeping each capability narrow and unambiguous, and returning errors a reasoning system can act on are not implementation details. They are the architecture.

**Operationally**, the architecture must assume degradation rather than failure. Conventional patterns detect failure — circuit breakers, timeouts, health checks — and all of them pass while quality declines. The architectural requirement is continuous evaluation as a first-class component: known-good cases run continuously, output quality monitored, drift detected. If quality monitoring is not in the architecture, it will not be added later, because nothing will ever appear to be broken.

**On governance**, boundaries are what make governance enforceable rather than aspirational. A policy saying “AI must not make credit decisions autonomously” is a statement. An architecture where the credit decision engine is deterministic and the model’s output enters as one scored input is a control. Architecture converts intention into structure, which is the only form of governance that survives delivery pressure.

## From my own work

When my team and I designed our division’s first customer-released Model Context Protocol server, the boundary was enforced by architecture, not policy: \*\*\* read-only tools, entitlement-scoped sign-in, secret redaction, a full audit trail, rate limiting and circuit breakers. Agents could read the platform; they could not change it. The design decisions are in my field note on [MCP server design](/field-manual/mcp-server-design/).

## A practical framework: six boundary questions

Applied to any AI-enabled system before it is built, and to any existing one you have inherited.

1. **What in this process must remain deterministic, and why?** Start here, not with where AI could help. The “why” should reference an obligation — regulatory, contractual, or client-facing — rather than a preference.
2. **Where does judgement enter, and what is the smallest surface that permits it?** Narrow deliberately. A system that could reach more than it needs will eventually be used that way.
3. **What can it read, and separately, what can it change?** These are different risk postures and should be different permission grants. Read-only first; write access earned per capability, not granted wholesale.
4. **Is every action attributable and reversible?** You must be able to reconstruct what it did and why, and undo it. Without this, incident investigation is guesswork.
5. **What does it do when uncertain?** Escalating loudly to a human is the correct default. A system that never escalates is not reliable — it is unable to recognise its own limits.
6. **How is quality measured continuously, and what happens when it drops?** With a defined threshold and a defined response, decided before deployment.

A seventh, for enterprises assembling several of these: **do these systems share a boundary model, or has each invented one?** Divergent boundary models across an AI portfolio produce an enterprise that cannot reason about its own aggregate risk — each system is individually defensible and the composite is unmappable.

## Where this view has limits

I should name the costs, because the argument above is not free.

Strong boundaries reduce capability. Many of the most valuable things a reasoning system can do depend on broad context and broad reach — the narrow, heavily-scoped version is genuinely less useful. An architecture that is maximally cautious will deliver less value than one that is appropriately cautious, and “appropriately” is a judgement nobody can make from first principles. It requires operating something real and learning where the boundary was drawn wrongly in both directions.

There is also a sequencing risk. An enterprise that insists on complete architectural clarity before deploying anything will be overtaken by one that deploys carefully into low-consequence processes and learns. Architecture designed entirely in advance of experience is usually designed wrong, because the failure modes that matter are not the ones you predicted.

My resolution — offered as a considered position rather than a rule — is to be rigid about the deterministic core and deliberately flexible everywhere else. Get the line right around what cannot tolerate judgement, enforce it structurally, and then allow genuine experimentation outside it. That gives you a defensible floor and room to learn above it.

## What leaders should reconsider

The reconsideration I’d press for is a reversal of the usual question.

Most enterprises are asking where AI can be applied. The more valuable question, and the one that will determine whether your architecture survives the next five years, is: **where does this enterprise require determinism, and is that boundary enforced by structure or by policy?**

If it is enforced by policy, it will erode under delivery pressure — not through anyone’s bad faith, but because policy is a request and structure is a constraint. If it is enforced by architecture, you have a foundation you can safely build judgement on top of, and extend deliberately for years.

That boundary is the most consequential architectural decision available to a technology leader right now. It is being made by default in most enterprises, which is to say it is being made by whoever last wired a model into a process.
