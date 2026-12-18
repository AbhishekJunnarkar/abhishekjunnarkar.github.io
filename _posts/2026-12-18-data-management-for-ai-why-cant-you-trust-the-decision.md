---
title: "Data Management for AI: If the Model Is Good, Why Can’t You Trust Its Decision?"
subtitle: "Owned, defined and traceable: what has to be true about data before an AI decision is safe."
date: 2026-12-18
minutes: 7
series: strategy-and-economics
tags: ["Data", "AI governance", "Architecture"]
description: "Why AI decisions fail long before the model does: data definitions, quality at source, storage sprawl, live and learning paths, fabric versus mesh, and earned autonomy, illustrated with my own platform work."
full_text: true
video: soon
hook: >-
  An engineer’s Terraform run fails at the end of a long day. Instead of raising a ticket, they ask their AI assistant why. Within seconds it reads the run, the policy check and the drift report, and explains the fix. On the platform I built, assistants make more than 120 million requests like that a month. People assume the hard part was the AI. It wasn’t. So what was?
questions:
  - "Why can two teams report different numbers for the same thing, and both be right?"
  - "Why should data quality be fixed where data is born, not where it’s used?"
  - "Why does every new database make your AI harder to trust, not easier?"
burning: "If the model isn’t the problem, what decides whether you can trust an AI decision?"
plot: >-
  Gartner found in 2025 that 63% of organisations lack, or aren’t sure they have, the data management practices AI needs, and predicted that 60% of AI projects without AI-ready data will be abandoned through 2026. Those numbers aren’t about models. They’re about everything that happens before the model sees a single record: definitions, quality, storage, ownership and the trail that explains a decision afterwards. This story walks that path, one link at a time, because a weak link limits everything after it.
climax: >-
  **Whether every piece of data it touched is owned, defined and traceable.** Owned, so someone answers for it. Defined, so two teams mean the same thing by the same word. Traceable, so that when a customer, a colleague or a regulator asks why, you can walk back from the decision to the record that caused it. A great model on weak foundations is a fast way to make confident mistakes. Get the foundations right and the model becomes the easy part.
---

## Small data gaps, big AI mistakes

None of these starts as an AI problem. Each starts as an ordinary data gap that nobody owned, then turns into a business problem once a model acts on it.

| The data gap | What the AI does with it | What the business feels |
|---|---|---|
| A source column changes type halfway through a migration | Keeps replicating, and the target quietly holds wrong values | Reports that don’t reconcile, found weeks after cutover |
| A runbook in the knowledge base is two versions old | The assistant confidently recommends a retired fix | Engineers lose an evening and stop trusting the assistant |
| Secrets and personal data sit in logs the assistant can read | Repeats them in an answer | A security incident instead of a productivity gain |
| An assistant can read more than the person asking may see | Answers with data from outside their entitlement | An access breach, created by a helpful tool |
| No record of which tool call produced which answer | Gives an answer nobody can reconstruct later | When it’s wrong, nobody can say why, so nobody can fix it |

The pattern is the same every time: the model behaves exactly as designed, on data that was never fit for the job.

## Data only becomes useful when someone agrees what it means

A failed infrastructure run is just a log: a status code, a timestamp, a workspace name and some error text. It becomes information when you add context: did this workspace pass yesterday, did a policy change overnight, is the error one we’ve seen before? Knowledge comes from patterns across thousands of runs, and the decision, what the engineer should do next, needs judgement. When an assistant gets this wrong, it’s rarely because the model can’t reason. It’s because the context it was handed was incomplete, stale or ambiguous.

## One number, two right answers

Ask an application team and a platform team whether a database migration is finished and you can get two honest, different answers. For one, it’s done when the data has been copied. For the other, it’s done when changes have caught up, the data has been validated and the application has been switched over with the old source kept as the way back. When I built a migration platform at J.P. Morgan, a big part of the value was simply giving every team one tested route, full load then change data capture, so “done” meant the same thing everywhere. More than 50 applications across more than 10 product lines moved that way with zero downtime. AI raises the stakes, because a model trained on one definition and measured on another looks broken when it isn’t. **Every number that matters needs a named owner and a written definition.**

## Not all data is equally ready to be trusted

Data comes in three shapes, and each is harder to govern than the last. Here’s how they look in the platforms I’ve built:

| | Structured | Semi-structured | Unstructured |
|---|---|---|---|
| What it looks like | Tables with fixed columns and types | Records whose shape can change | Free text, files and conversations |
| From my work | Migrated application databases on RDS and Aurora | Terraform run logs, policy results and MCP request payloads | Runbooks, wikis, tickets and chat threads |
| Where it lives | Relational databases and warehouses | Document stores, log platforms, lakehouses | Object storage, search and vector indexes |
| How you use it | SQL, reports, dashboards | Pull out the fields, then query | Search, summarise and answer with AI |
| How easy to govern | Easiest: types, constraints and owners already exist | Harder: fields appear, vanish or change type | Hardest: rarely labelled, often unowned |

The irony is that AI assistants are most eager to read the column on the right, the one nobody governs. A runbook nobody owns becomes advice nobody can stand behind. **Unstructured data needs owners, review dates and labels before an AI is allowed to read it.**

## Fix quality where the data is born

In a cross-engine migration, types never map one to one. A date stored as text in one engine and as a date in another, or a large object the target handles differently, can pass a copy and still be wrong. The cheapest place to catch that is before anything moves. That’s why the migration workflow I led, built in AWS Step Functions with custom Lambda functions, started with the steps people skip under pressure: pre-migration analysis and verification of both the source and the target. The same rule applies to AI. Accuracy, completeness, consistency, timeliness, validity and uniqueness each need a check where data enters, not a clean-up after the model has already learned from it.

## Every new database is a new promise to keep

Moving 50-plus applications to RDS, Aurora and S3 taught me that every store is a choice with a running cost. A relational engine keeps money and records consistent. Object storage keeps history cheaply. Then AI arrives and asks for more: a vector index for search by meaning, a feature store so training and live scoring see the same inputs. Each is the right tool for its job. Each also adds skills, copies, access rules and backups to manage. The question isn’t “which database is best?” It’s “how many promises can we afford to keep?”

## A live path that decides, and a learning path that improves

Change data capture taught me a pattern I now see in every AI system. You copy the bulk once, then a continuous stream of changes keeps the target honest, and you keep the source untouched as the way back. Trustworthy AI needs the same two speeds. A fast path answers while someone waits: on the MCP server I built, that’s read-only tools that respond in seconds, running active-active across two AWS regions. A slow path improves the next answer: logs, traces and outcomes flowing into observability, so drift and failures are seen and fixed. The fast path makes today’s decision. The slow path makes tomorrow’s better. Most failures sit in the hand-off between the two.

## Fabric connects data, mesh gives it owners

As more teams build pipelines and models, two ideas compete. A data fabric connects data where it already sits, through a smart metadata layer for discovery, lineage and policy. A data mesh moves ownership to the domains that create the data, each publishing data products. Fabric is mostly a technology change. Mesh is mostly an organisational one, and it only works if domains will fund data owners and leaders accept shared measures. Discipline has to come before decentralisation.

## Autonomy is earned in steps

AI assistants and agents raise the stakes, because they don’t just read, they act. The MCP server I built started deliberately small: read-only agent permissions, sign-in scoped to each user’s own entitlements, secrets redacted, every call audited, with rate limits and circuit breakers in front of a platform that runs 80,000 to 100,000 Terraform runs a day. In my own side project, AUTO-S, agents can draft infrastructure changes but a human approves before anything deploys. Autonomy is something a system earns in steps, each backed by measured results and a tested way back. And when you fund the foundations, rank work by deadline and dependency before visibility, and show a measurable result within about 90 days so support doesn’t fade.

So the model was never the hard part. Which leaves the question this story started with.

<p class="st-credit"><em>This story is my own synthesis of a session on Data Foundations, Modern Data Infrastructure and Management, by Dr Sathya Venkatraman in the IITM Future CTAIO programme (December 2026). Any errors are mine. Statistics: <a href="https://www.gartner.com/en/newsroom/press-releases/2025-02-26-lack-of-ai-ready-data-puts-ai-projects-at-risk" rel="noopener">Gartner press release, 26 February 2025</a>.</em></p>
