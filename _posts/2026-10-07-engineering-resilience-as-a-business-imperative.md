---
title: "Engineering Resilience: Who Actually Decided How Reliable Your Systems Should Be?"
medium_title: "Engineering Resilience as a Business Imperative"
subtitle: "Reliability is not an engineering virtue to be traded against delivery speed. It is the enterprise’s capacity to keep its promises."
date: 2026-10-07
minutes: 7
series: strategy-and-economics
tags: ["Resilience", "Strategy"]
description: "Reliability targets in most enterprises are never decided; they emerge. Why resilience is a business decision with a price, and five questions to ask per service."
canonical_url: https://medium.com/@realagentic/engineering-resilience-as-a-business-imperative-d5e4bf69344b
medium_url: https://medium.com/@realagentic/engineering-resilience-as-a-business-imperative-d5e4bf69344b
full_text: true
image: https://miro.medium.com/v2/resize:fit:700/0*Fj_GXpoY8ZxVdZEw
hook: >-
  Ask anyone in your organisation who decided how reliable your systems should be. The usual answer is silence, followed by something about best practice. That silence is the problem. Why?
questions:
  - "How do reliability targets emerge when nobody chooses them?"
  - "Which five questions should you ask for every service?"
burning: "What single act turns resilience from an argument engineers lose into a commitment the business owns?"
plot: >-
  In most enterprises reliability targets are never decided; they accumulate from individual engineering judgements, past incidents and whatever the last architect thought was sensible. Nobody chose them, so nobody owns them, funds them or trades them consciously. Meanwhile the business makes promises to customers, regulators and counterparties that depend entirely on them.
climax: >-
  **Make each reliability target a business decision, on the record, with a price.** Otherwise you already have the alternative: targets nobody chose, funded by nobody's budget, protecting promises nobody mapped, discovered for the first time during an incident.
---

![](https://miro.medium.com/v2/resize:fit:700/0*Fj_GXpoY8ZxVdZEw)

*Photo by [Nils Rasmusson](https://unsplash.com/@nilsynils?utm_source=medium&utm_medium=referral) on [Unsplash](https://unsplash.com/?utm_source=medium&utm_medium=referral)*

## Who in your organisation decided how reliable your systems should be?

Ask this directly and the answer is usually silence, followed by something about best practice.

That silence is the problem. Reliability targets in most enterprises are not decided; they emerge. They are the accumulated residue of individual engineering judgements, historical incidents, and whatever the last architect thought was sensible. Nobody chose them, which means nobody owns them, which means they cannot be funded deliberately or traded consciously.

Meanwhile the business makes promises — to customers, to regulators, to counterparties — that depend entirely on those undecided targets. In my view this is one of the more significant governance gaps in enterprise technology, and it persists because it is nobody’s obvious job to notice.

## Why this matters now

Resilience has moved from a technical concern to a board-level one for reasons that have little to do with technology failing more often.

**Dependency chains got longer and less visible.** A modern enterprise service depends on internal platforms, cloud provider services, third-party APIs, data feeds, and increasingly model providers. Each dependency is reliable in isolation. Multiplied together, and with failure modes that correlate in ways nobody mapped, the composite is considerably less reliable than any component — and the chain is usually longer than anyone can draw from memory.

**Regulatory expectations shifted from recovery to continuity.** In regulated industries the question has moved from “can you restore service?” to “can you continue to deliver the service through disruption, and have you demonstrated it?” That is a materially higher bar, and it makes resilience a matter of evidence rather than intention.

**AI-enabled systems introduced a failure mode the discipline wasn’t designed for.** Classic resilience engineering assumes failure is detectable — something stops working, a signal fires, recovery begins. A probabilistic system can degrade substantially while remaining fully available. Every health check passes. Latency is normal. The output is confident, well-formed, and worse than it was last month. None of our conventional resilience instrumentation sees this, and it is becoming a larger share of what we run.

For financial services in Europe this is no longer optional. The EU’s Digital Operational Resilience Act (DORA) has applied since 17 January 2025 and makes ICT resilience an explicit responsibility of the management body ([Regulation (EU) 2022/2554](https://eur-lex.europa.eu/eli/reg/2022/2554/oj)).

## The core idea

**Resilience is a product decision, not an engineering standard — and it should carry an explicit target owned by the business, because the alternative is an implicit target owned by nobody.**

The common framing of reliability as a trade-off against delivery speed is where the damage starts. Framed that way, resilience becomes insurance: a cost that competes against features, justified by risks that have not happened. That framing guarantees underfunding, because features have advocates and hypothetical incidents do not. It also guarantees a predictable cycle — underinvestment, incident, brief period of unlimited resilience funding, gradual return to underinvestment as the memory fades.

The reframing I’d argue for is that reliability is a feature with a price, and different services warrant different prices. A client-facing payment path and an internal reporting tool should not have the same target, and pretending otherwise either over-engineers the second or under-engineers the first. Usually both.

The moment reliability has an explicit number, three things change. It can be funded deliberately rather than defensively. It can be traded consciously — a business owner who wants a higher target can be shown the cost, and one who declines the cost has made a real decision on the record. And it becomes possible to be _deliberately_ less reliable where that is genuinely the right answer, which is a freedom engineers rarely have because nobody will authorise it.

## The CTAIO perspective

**Strategically**, resilience is the enterprise’s capacity to keep promises. That is the translation that works with boards, because it connects to the thing they already care about: whether the institution can be relied upon. Framed as uptime percentages, resilience is a technical metric that invites delegation. Framed as promise-keeping capacity, it is unambiguously a leadership concern.

**On technology**, the uncomfortable truth is that most enterprise resilience is theoretical — documented, designed, and never demonstrated. A failover that has not been executed under realistic conditions is a hypothesis. A runbook nobody has followed during an incident is fiction. The gap between designed and demonstrated resilience is, in my experience, the single largest source of unpleasant surprise during real events, and it is entirely knowable in advance. The only way to know your resilience is real is to have broken it on purpose, with the business’s knowledge, and watched what happened.

**Operationally**, the leading indicator worth watching is not incident count. It is toil — the volume of manual, repetitive operational work required to keep things running. Toil is where reliability debt accumulates before it becomes visible. A team spending most of its capacity on manual operational work has no capacity for the engineering that would reduce it, and that spiral is usually well advanced before any incident metric moves. In platform work I’ve found toil to be the most honest health signal available, precisely because nobody optimises it for reporting.

**On governance**, the practice that changes behaviour is making reliability targets explicit and business-owned, with the cost attached. This converts an engineering argument that engineers usually lose into a business decision with an accountable owner. It also surfaces the cases where the business genuinely does not want to pay for high reliability — which is a legitimate answer, and far better recorded than assumed.

**On people**, incident culture is the real determinant and it is set from the top. In organisations where incidents produce blame, engineers systematically reduce their exposure: smaller changes, slower releases, more approval layers, less candour about near-misses. Reliability appears to improve while the organisation loses both speed and its most valuable source of information about how systems actually fail. Blameless review is not a cultural nicety; it is the mechanism by which an organisation learns anything from failure at all.

## From my own work

The service I know best is the MCP server I designed for an infrastructure platform that handles 80,000–100,000 Terraform runs a day. It runs active-active across two AWS regions, with rate limiting and circuit breakers in front of the platform. Those targets were chosen and written down, which is the habit this article argues for. The details are in my field notes on [MCP server design](/field-manual/mcp-server-design/) and [circuit breakers](/field-manual/circuit-breakers/).

## A practical framework: five resilience questions per service

Applied per service rather than per enterprise, because an enterprise-wide reliability posture is how you end up over-engineering the unimportant and under-engineering the critical.

1. **What promise does this service let the business make?** The answer in business terms. If nobody can state it, the service’s target cannot be set rationally — and that is worth knowing.
2. **What reliability target has the business explicitly accepted, with the cost attached?** A number, owned by a named business role, with the investment required to meet it. Absence of an answer means the target is implicit and unfunded.
3. **When did we last demonstrate recovery under realistic conditions?** A date. “It’s designed to fail over” is not a date.
4. **What are the dependencies we cannot control, and what happens when each degrades?** Cloud services, third parties, data feeds, model providers. Graceful degradation per dependency, not a single disaster scenario.
5. **How much toil does this service require, and is that trend improving?** The leading indicator. A worsening trend predicts incidents more reliably than any current incident count.

For AI-enabled services, one more that conventional resilience practice omits entirely: **how would we detect degradation while the system remains available?** Continuous evaluation against known-good cases, output quality monitoring, sampled review. Uptime tells you nothing about whether a probabilistic system is still doing its job.

## The honest trade-offs

I don’t want to present resilience as a free good with only political obstacles.

Resilience investment genuinely competes with capability delivery. Hours spent on failure testing are hours not spent on features, and an organisation that over-indexes on reliability can become slow in a way that costs more commercially than the incidents it prevented. Reliability beyond what the business needs is waste, and it is waste that feels virtuous, which makes it hard to challenge.

There is also a real tension between resilience and change. The most reliable system is one nobody touches — and it is also the one accumulating unpatched vulnerabilities, ageing dependencies, and institutional ignorance as the people who understood it move on. Stability achieved through immobility is a slower failure, not a safer one.

The resolution is not balance as a slogan. It is explicitness: a stated target, an accepted cost, a named owner, and a demonstrated capability. With those four, the trade-off is a decision. Without them, it is a drift.

## What leaders should do differently

The change I’d press for is narrow and achievable: **for your most critical services, get a reliability target explicitly accepted by a named business owner, with the cost attached.**

Not an engineering standard. Not best practice. A business decision, on the record, with a price. That single act converts resilience from an argument engineers lose quietly into a commitment the enterprise has made deliberately.

Because the alternative is already in place and rarely acknowledged: a set of reliability targets nobody chose, funded by nobody’s budget, protecting promises nobody mapped — discovered for the first time during an incident, at the least convenient possible moment.
