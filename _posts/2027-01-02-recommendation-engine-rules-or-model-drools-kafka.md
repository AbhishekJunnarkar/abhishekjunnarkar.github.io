---
title: "Recommendation Engine: When Should Rules Decide Instead of a Model?"
subtitle: "Business rules in Drools, delivery through Kafka, and what an architect has to settle between the two."
date: 2027-01-02
series: system-design
tags: ["System design", "Architecture", "Kafka", "Drools", "Explainability"]
description: "How to design a rules-based recommendation engine: when business rules suit the decision better than a model, how to change rules safely, and how to deliver results through Kafka."
full_text: true
hook: >-
  A customer opens a banking app and sees a suggestion to move some money into a savings account. They call the bank and ask why they were shown it. The person who takes the call needs an answer that is true, short and the same one a colleague would give tomorrow. Whether they have one was settled long before the call, when somebody chose how the system would decide.
questions:
  - q: "When do rules suit a recommendation better than a model?"
    a: "When the bank has to explain each decision, when policy sets firm limits, or when there isn’t enough outcome data to learn from."
  - q: "What is the hardest part of running a rules engine?"
    a: "Changing it. A new rule can alter results that nobody meant to touch, so each change needs to be compared with the old results before release."
  - q: "What happens if the same recommendation is delivered twice?"
    a: "Nothing visible, if the receiver is built for it. Each recommendation carries its own ID, and the receiver ignores an ID it has already handled."
burning: "If you were starting today, would you still choose rules?"
plot: >-
  We’ll follow one suggestion from the decision to the systems that act on it. First, what a rules engine does and where it earns its place. Then how to change a rule without surprises, and how to send the result to other systems without tying them all together.
climax: >-
  **Yes, for deciding what may be recommended. For choosing the best of what’s left, I’d test a model.** The rules would run first and remove anything the customer isn’t eligible for or the bank doesn’t allow. A model could then rank the remaining options, and it would have to beat a simple fixed order before I kept it. When the customer calls, the bank can still say exactly which rules applied. If the model is ever wrong or unavailable, the fixed order takes over and the service carries on.
---

## Where this comes from

At Cognizant I worked on a recommendation engine for a banking client. Business rules in Drools made the decisions, and the results went to downstream systems through Apache Kafka. It went into production and was enhanced over two years.

This article is about the general design. The savings example and the rules in it are invented, and I’ve left out how the client’s system worked inside.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 196" role="img" aria-label="Customer facts go into a rules engine, which produces a recommendation with its reasons. The recommendation is published to Kafka, and three receiving systems read it independently." xmlns="http://www.w3.org/2000/svg"><defs><marker id="re-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="8" y="68" width="136" height="58" rx="12"/><text x="76" y="93" class="sd-t">Facts</text><text x="76" y="110" class="sd-s">about the customer</text></g>
<g class="sd-n sd-guard"><rect x="184" y="68" width="136" height="58" rx="12"/><text x="252" y="93" class="sd-t">Rules engine</text><text x="252" y="110" class="sd-s">decides, with reasons</text></g>
<g class="sd-n sd-store"><rect x="360" y="68" width="136" height="58" rx="12"/><text x="428" y="93" class="sd-t">Kafka topic</text><text x="428" y="110" class="sd-s">keeps the result</text></g>
<g class="sd-n sd-ext"><rect x="564" y="8" width="148" height="48" rx="12"/><text x="638" y="37" class="sd-t">Mobile app</text></g>
<g class="sd-n sd-ext"><rect x="564" y="73" width="148" height="48" rx="12"/><text x="638" y="102" class="sd-t">Call centre</text></g>
<g class="sd-n sd-ext"><rect x="564" y="138" width="148" height="48" rx="12"/><text x="638" y="167" class="sd-t">Reporting</text></g>
<path class="sd-e" d="M144,97 H182" marker-end="url(#re-a)"/>
<path class="sd-e" d="M320,97 H358" marker-end="url(#re-a)"/>
<path class="sd-e" d="M496,97 H562" marker-end="url(#re-a)"/>
<path class="sd-e" d="M530,97 V32 H562" marker-end="url(#re-a)"/>
<path class="sd-e" d="M530,97 V162 H562" marker-end="url(#re-a)"/>
</svg><figcaption>The general shape. The receiving systems are examples, not the client’s.</figcaption></figure>

## What the rules engine does

A rules engine keeps decisions apart from the rest of the code. You give it facts, such as an account balance or a customer’s age. It finds the rules whose conditions match and runs them.

For the savings suggestion, the rules might be:

1. If the customer already has this savings account, don’t suggest it.
2. If the customer has asked for no marketing, suggest nothing.
3. If the balance has stayed above a set level for three months, suggest the savings account.

Each one is short enough for a product owner to read and correct. That matters, because the people who know the policy are rarely the people who write the code.

The engine can also record which rules ran. Store that with each recommendation and the call centre has its answer: the balance was above the level for three months, and nothing ruled the suggestion out.

<details class="fm-q"><summary>When are rules the wrong choice?</summary><div><p>When the pattern is too subtle or changes too quickly for anyone to write down. If a team keeps adding exceptions to match customer behaviour, the rules are doing a model’s job badly. A handful of fixed conditions may not need an engine either, because ordinary code is easier to run.</p></div></details>

## Two rules can be right and still disagree

Rule 2 says to suggest nothing. Rule 3 says to suggest the savings account. A customer can match both.

Drools places every matching rule on an agenda. You can give a rule a priority, called salience, and [the higher value runs first](https://docs.drools.org/latest/drools-docs/drools/rule-engine/index.html). Running first isn’t the same as having the last word, though. Unless the first rule stops the second, both will run.

I’d rather separate the stages. Eligibility rules run first and remove options. Suggestion rules then choose from what remains. The order is visible in the design, and nobody has to remember why one rule has a priority of 50 and another has 60.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 128" role="img" aria-label="Two stages of rules. All options go into the eligibility stage, which removes some. The suggestion stage chooses from what remains, and the reasons are stored with the result." xmlns="http://www.w3.org/2000/svg"><defs><marker id="rs-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="8" y="30" width="146" height="58" rx="12"/><text x="81" y="64" class="sd-t">All options</text></g>
<g class="sd-n sd-guard"><rect x="194" y="30" width="146" height="58" rx="12"/><text x="267" y="55" class="sd-t">Eligibility</text><text x="267" y="72" class="sd-s">removes options</text></g>
<g class="sd-n sd-guard"><rect x="380" y="30" width="146" height="58" rx="12"/><text x="453" y="55" class="sd-t">Suggestion</text><text x="453" y="72" class="sd-s">chooses from the rest</text></g>
<g class="sd-n sd-store"><rect x="566" y="30" width="146" height="58" rx="12"/><text x="639" y="55" class="sd-t">Result</text><text x="639" y="72" class="sd-s">stored with reasons</text></g>
<path class="sd-e" d="M154,59 H192" marker-end="url(#rs-a)"/>
<path class="sd-e" d="M340,59 H378" marker-end="url(#rs-a)"/>
<path class="sd-e" d="M526,59 H564" marker-end="url(#rs-a)"/>
</svg><figcaption>Two stages instead of a long list of priorities.</figcaption></figure>

## Changing a rule without surprises

Suppose the bank lowers the balance level in rule 3. The change is one number. Its effect could be thousands of new suggestions on the first morning.

Before releasing a rule change, I’d want four things:

- **A version.** Every recommendation records the version of the rules that produced it.
- **A comparison.** Run the old and new rules over the same recorded cases and list every result that changed.
- **A business review.** The policy owner looks at the differences, which is easier than reading the rule.
- **A way back.** The previous version can be restored without a new build.

The comparison does most of the work. It turns “is this rule correct?” into “did you expect these customers to be affected?”, and a policy owner can answer that one.

## Delivering the result

The engine could call each receiving system directly. That’s the simplest choice for one receiver that needs the answer straight away.

With several receivers, direct calls begin to cost more. The engine has to know about each of them, and wait for them, and decide what to do when one is down.

With Kafka, the engine publishes the recommendation once. Each receiving system reads it at its own pace, in its own [consumer group](https://kafka.apache.org/44/design/design/). One that was down for an hour can carry on from where it stopped, as long as the messages are still kept. A new receiver can be added without changing the engine.

That freedom moves some work to the receivers, and the design has to say how they handle three cases:

- **The same recommendation arrives twice.** Kafka’s [default is at-least-once delivery](https://kafka.apache.org/44/design/design/), so repeats will happen. Give each recommendation an ID and have the receiver ignore the ones it has seen. I’ve written a small version of this in [the idempotent consumer story](/stories/idempotent-consumer-in-python/).
- **An old one arrives after a newer one.** Kafka keeps order within a partition, not across a whole topic. Using the customer as the key keeps one customer’s recommendations together.
- **It arrives too late to be useful.** A suggestion based on last month’s balance may be wrong today. Put an expiry time on it and let the receiver drop it.

<details class="fm-q"><summary>What if the engine saves its decision but fails before publishing it?</summary><div><p>Then the record says a recommendation was made, and no other system ever hears of it. A common answer is an outbox. The engine saves the decision and the outgoing message in the same database transaction, and a separate process publishes whatever is waiting. It may publish something twice after a failure, which is one more reason for receivers to ignore repeats.</p></div></details>

## Keeping the promise to other teams

Once other systems read these messages, their format is a promise. Renaming one field can break a system that the engine’s team has never seen.

Contract tests catch this early. The receiving team writes down what it relies on, and the engine’s build fails if a change breaks it. Tools such as [Spring Cloud Contract](https://docs.spring.io/spring-cloud-contract/reference/getting-started/introducing-spring-cloud-contract.html) do this for both web requests and messages. They check the format, and the rules still need tests of their own.

## What I’d ask in a design review

- Who owns each rule, and can that person read it?
- Can we say why a customer saw a recommendation six months ago?
- Which results change if this rule changes?
- What does each receiver do with a repeat, a late arrival or an expired message?
- Which decisions must never be left to a model?

*The examples are invented and the diagrams are my own. Views are my own.*
