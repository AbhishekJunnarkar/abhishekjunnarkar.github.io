---
title: "Blockchain or Database: Can an AI Architect Agent Tell You Which One You Need?"
subtitle: "The design of a “Do we need a blockchain?” agent skill: decision gates, a contract, and the reasons it gives."
date: 2026-12-21
minutes: 9
series: agentic-systems
tags: ["Agentic AI", "Agent skills", "Blockchain", "Architecture"]
description: "A design for an AI agent skill that reviews a blockchain proposal and returns database, shared ledger or blockchain with its reasons: the decision gates, the output contract, why the verdict is decided in code, how it is tested against hype, and the trade-offs."
full_text: true
video: soon
hook: >-
  In a recent class on blockchain, I asked the question I suspect half the room was thinking: if data can sit in a relational database with the right access controls, why isn’t that enough? The answer took two hours. Most blockchain proposals never get two hours. They are approved on enthusiasm or rejected on reflex. So I started designing an agent skill that does what that class did for me: read a proposal, ask the awkward questions, and come back with database, shared ledger or blockchain, and the reasons.
questions:
  - "Which single question removes most blockchain proposals?"
  - "What should the model decide, and what should be decided in code?"
  - "How do you stop an AI from being impressed by the word blockchain?"
burning: "If a use case passes every technical test, why might the right answer still be no?"
plot: >-
  This is a design, not a shipped product. It covers the question behind every proposal, the three verdicts, the decision gates, the skill’s contract, how it reasons, how it is tested, and the trade-offs I’d defend in a design review. The gates combine a published decision framework with concepts from my course notes, and the worked examples are ones whose outcomes are public or that I built myself.
climax: >-
  **Because technical fit only tells you a ledger could work. Whether it will depends on who joins and who governs.** TradeLens is the proof. A shared ledger across shipping lines, ports and customs was the right shape for the problem, and Maersk and IBM still closed it because, in their words, “the need for full global industry collaboration has not been achieved.” So the skill gives two answers, not one: what fits, and whether it can be funded yet. Most of the time the honest verdict is a database with a better agreement around it, and an architect who can say that clearly saves more money than one who can build a chain.
---

<p class="sd-lead">A design breakdown of an agent skill I am building as a personal project: a “Do we need a blockchain?” architect. You describe a proposal in plain language. It interviews you for the facts that matter, runs them through fixed decision gates and returns a decision record: <strong>database, shared ledger or blockchain</strong>, whether it is fundable yet, and the reasons. Nothing here is shipped, so there are no usage numbers. What there is, is the reasoning, laid out the way I would take it into a design review.</p>
<nav class="sd-toc" aria-label="On this page"><b>On this page</b><ol><li><a href="#owner">The question behind every proposal</a></li><li><a href="#verdicts">Three verdicts</a></li><li><a href="#requirements">Requirements</a></li><li><a href="#gates">The decision gates</a></li><li><a href="#contract">The skill’s contract</a></li><li><a href="#reasoning">Model for facts, code for the verdict</a></li><li><a href="#cases">Worked examples</a></li><li><a href="#testing">Testing it against hype</a></li><li><a href="#tradeoffs">Trade-offs I’d defend</a></li><li><a href="#limits">What it will not tell you</a></li></ol></nav>

<h2 id="owner">The question behind every proposal</h2>
<p>The answer I got in class, once I had worked it through, was simple. <strong>A database always has an owner.</strong> The owner decides what is true when two records disagree. The owner can change history. And the owner can read everything. If I run the database that my competitors write to, nothing stops me making a read-only copy tomorrow and studying their customers, volumes and prices. Access controls don’t help, because I am the one who sets them.</p>
<p>So the real question is never “should we use blockchain?” It is <strong>“who holds the pen, and will everyone else accept that?”</strong> When one party holds the pen and the others are content, a database is faster, cheaper and easier to fix. When several organisations must write to the same record and none will let a rival hold the pen, you need a record that no single member controls. Everything else in this design follows from that one idea.</p>

<h2 id="verdicts">Three verdicts</h2>
<p>The skill returns one of three verdicts. The labels matter, because “blockchain” is used for very different things:</p>
<div class="sd-entities"><div class="sd-entity"><b>Database</b><code>one owner that every writer accepts</code><span>Includes a database run by a regulator, a utility or a neutral operator. Fast, cheap, and mistakes can be corrected by the owner. The default.</span></div><div class="sd-entity"><b>Shared ledger</b><code>known members, each holding a copy</code><span>A permissioned network, such as Hyperledger Fabric, R3 Corda or a permissioned Besu network. Members are identified and admitted under agreed rules, and no single member can rewrite the record on its own.</span></div><div class="sd-entity"><b>Blockchain</b><code>open to anyone, publicly verifiable</code><span>A public network such as Bitcoin or Ethereum. Fits when participants don’t know each other and anyone must be able to check the record. Rarely right for commercial records, because the data is visible to all.</span></div></div>

<h2 id="requirements">Requirements</h2>
<div class="sd-req"><div><h4>Functional</h4><ul><li>Accept a proposal in <b>plain language</b>: a paragraph, a business case or a slide’s worth of text.</li><li><b>Extract the facts</b> that decide the answer, each with the sentence it came from.</li><li><b>Ask</b> for any missing fact instead of guessing it.</li><li>Return a <b>verdict</b>, whether it is <b>fundable yet</b>, and the gate-by-gate reasons.</li><li>Say <b>what would change the answer</b>, and which controls are needed whatever the verdict.</li></ul><h4 class="sd-oos">Out of scope</h4><ul class="sd-muted"><li>Choosing a vendor or platform.</li><li>Writing smart contracts.</li><li>Cost estimates in money.</li><li>Anything about a specific employer’s systems.</li></ul></div><div><h4>Non-functional</h4><ul><li><b>Deterministic.</b> The same facts always give the same verdict.</li><li><b>Explainable.</b> Every verdict points to the gate that decided it.</li><li><b>Advisory only.</b> It has no tools that act. It reads, asks and recommends.</li><li><b>Hype-resistant.</b> Enthusiastic wording must not move the verdict.</li><li><b>Portable.</b> Packaged as an Agent Skill, so the same files work in Claude Code, the Claude apps and the API.</li></ul></div></div>
<p>Two of these decide most of the design. “Deterministic” means the verdict can’t be left to the model’s mood on the day. “Hype-resistant” means the skill must judge the facts of a proposal, not its vocabulary.</p>

<h2 id="gates">The decision gates</h2>
<p>The gates run in two stages. The first asks whether a ledger <em>fits</em> the problem. It follows the structure of Wüst and Gervais’s paper <em>Do you need a Blockchain?</em>, which compares permissionless and permissioned blockchains with a centrally managed database. The second asks whether a ledger that fits is <em>viable</em>, using concepts from my course notes: material value, critical mass and governance, plus a check on how true the data is when it enters.</p>
<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 470" role="img" aria-label="Decision gates: shared writing, accepted owner and known writers lead to database, shared ledger or blockchain, followed by four viability checks" xmlns="http://www.w3.org/2000/svg"><defs><marker id="sd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="10" y="24" width="150" height="52" rx="12"/><text x="85" y="46" class="sd-t">Proposal</text><text x="85" y="63" class="sd-s">plain language</text></g>
<path class="sd-e" d="M160,50 H198" marker-end="url(#sd-arrow)"/>
<g class="sd-n sd-guard"><rect x="200" y="24" width="270" height="52" rx="12"/><text x="335" y="45" class="sd-t">G1 Shared writing</text><text x="335" y="63" class="sd-s">Do several organisations write one record?</text></g>
<g class="sd-n sd-guard"><rect x="200" y="104" width="270" height="52" rx="12"/><text x="335" y="125" class="sd-t">G2 Accepted owner</text><text x="335" y="143" class="sd-s">Would every writer accept one operator?</text></g>
<g class="sd-n sd-guard"><rect x="200" y="184" width="270" height="52" rx="12"/><text x="335" y="205" class="sd-t">G3 Known writers</text><text x="335" y="223" class="sd-s">Is every writer identified and admitted?</text></g>
<g class="sd-n sd-store"><rect x="516" y="24" width="194" height="52" rx="12"/><text x="613" y="46" class="sd-t">Database</text><text x="613" y="63" class="sd-s">you already own the record</text></g>
<g class="sd-n sd-store"><rect x="516" y="104" width="194" height="52" rx="12"/><text x="613" y="126" class="sd-t">Database</text><text x="613" y="143" class="sd-s">run by the accepted operator</text></g>
<g class="sd-n sd-edge"><rect x="516" y="184" width="194" height="52" rx="12"/><text x="613" y="206" class="sd-t">Shared ledger</text><text x="613" y="223" class="sd-s">permissioned, known members</text></g>
<g class="sd-n sd-ext"><rect x="516" y="264" width="194" height="52" rx="12"/><text x="613" y="286" class="sd-t">Blockchain</text><text x="613" y="303" class="sd-s">public, anyone can verify</text></g>
<path class="sd-e" d="M470,50 H514" marker-end="url(#sd-arrow)"/><text x="484" y="44" class="sd-el">no</text>
<path class="sd-e" d="M335,76 V102" marker-end="url(#sd-arrow)"/><text x="342" y="94" class="sd-el">yes</text>
<path class="sd-e" d="M470,130 H514" marker-end="url(#sd-arrow)"/><text x="490" y="124" class="sd-el">yes</text>
<path class="sd-e" d="M335,156 V182" marker-end="url(#sd-arrow)"/><text x="342" y="174" class="sd-el">no</text>
<path class="sd-e" d="M470,210 H514" marker-end="url(#sd-arrow)"/><text x="490" y="204" class="sd-el">yes</text>
<path class="sd-e" d="M335,236 V290 H514" marker-end="url(#sd-arrow)"/><text x="342" y="258" class="sd-el">no</text>
<path class="sd-e sd-dash" d="M10,342 H710"/>
<text x="10" y="362" class="sd-el">Stage 2: any ledger verdict must also pass four viability checks before it is fundable</text>
<g class="sd-n sd-guard"><rect x="10" y="374" width="166" height="56" rx="12"/><text x="93" y="397" class="sd-t">V1 Material value</text><text x="93" y="415" class="sd-s">beats a database?</text></g>
<g class="sd-n sd-guard"><rect x="188" y="374" width="166" height="56" rx="12"/><text x="271" y="397" class="sd-t">V2 Critical mass</text><text x="271" y="415" class="sd-s">will enough join?</text></g>
<g class="sd-n sd-guard"><rect x="366" y="374" width="166" height="56" rx="12"/><text x="449" y="397" class="sd-t">V3 Governance</text><text x="449" y="415" class="sd-s">rules, fees, liability, exit</text></g>
<g class="sd-n sd-guard"><rect x="544" y="374" width="166" height="56" rx="12"/><text x="627" y="397" class="sd-t">V4 Truth at entry</text><text x="627" y="415" class="sd-s">who vouches for the data?</text></g>
<text x="360" y="456" class="sd-el" text-anchor="middle">Output: a decision record with the gate trace, what would change it, and controls still needed</text>
</svg><figcaption>Stage 1 decides what fits. Stage 2 decides whether it can be funded yet.</figcaption></figure>
<p><strong>G1, shared writing,</strong> is the single question that removes most proposals. If one organisation writes the record, even across many departments, it already owns the record and a database is the answer. <strong>G2, accepted owner,</strong> catches the next group: several organisations write, but all of them would accept a regulator, a utility or a neutral operator to run it. Only when no such owner exists does a ledger earn its cost. <strong>G3, known writers,</strong> separates the enterprise case from the public one. Known, admitted members point to a shared ledger. Unknown participants point to a public blockchain.</p>
<p>Stage 2 is where good ideas go to be tested. <strong>V1</strong> asks whether the cost, delay or risk removed is large enough to fund the change, measured against the database alternative, not against doing nothing. <strong>V2</strong> asks whether enough members will join, each for its own gain, and who the anchor members are. <strong>V3</strong> asks who sets the rules, who pays, who is liable, how a member leaves and whether any one member’s control is capped. <strong>V4</strong> asks what puts facts onto the ledger and who answers when they are wrong, because a ledger protects a record after entry, not its accuracy at entry.</p>

<h2 id="contract">The skill’s contract</h2>
<p>An Agent Skill is a folder with a <code>SKILL.md</code> file that tells the model when to use it and how, plus any scripts and data it needs. The model loads it only when a request matches its description. The layout I am designing:</p>

```text
blockchain-fit-architect/
  SKILL.md        when to use it, the interview, the output format
  gates.yaml      the gates and viability checks, as data
  decide.py       applies the gates to the facts; no model in the loop
  cases/          worked examples with known outcomes, used as tests
```

```markdown
---
name: blockchain-fit-architect
description: Use when someone proposes a blockchain, distributed ledger or
  tokenisation project and wants to know whether it needs one. Interviews for
  the facts, applies fixed decision gates and returns database, shared ledger
  or blockchain, whether it is fundable yet, and the reasons.
---
```

<p>The output is a decision record, so it can be pasted into an architecture decision log as it is. Here it is for the TradeLens example, using only public facts:</p>

```json
{
  "verdict": "shared_ledger",
  "fundable": "not_yet",
  "gates": [
    {"id": "G1", "answer": "yes",
     "evidence": "Lines, ports and customs all update the same shipment"},
    {"id": "G2", "answer": "no",
     "evidence": "Rival lines would join only a separate, neutral company"},
    {"id": "G3", "answer": "yes",
     "evidence": "Members are known organisations, admitted to the network"}
  ],
  "blocking": [
    {"id": "V2", "reason": "Value needs most of the industry; rivals held back"},
    {"id": "V3", "reason": "One member held the majority of the operator"}
  ],
  "would_change_answer": [
    "Anchor commitments from competing carriers before the build",
    "Governance in which no single member's control is decisive"
  ],
  "controls_still_needed": [
    "A named source of truth for each event at entry",
    "Key issue and revocation",
    "Data visibility rules between competitors"
  ]
}
```

<h2 id="reasoning">Model for facts, code for the verdict</h2>
<p>The central design decision is what the model decides and what it doesn’t. There are three ways to build this:</p>
<div class="sd-ladder"><div class="sd-opt sd-weak"><span class="sd-grade">Weak</span><h4>One prompt: “Should this be on a blockchain?”</h4><p>The model reads the proposal and gives an opinion.</p><p class="sd-catch"><b>Catch:</b> fluent and inconsistent. Run it twice and the verdict can change. Wording such as “immutable” and “trustless” pulls the answer towards yes, and nobody can say which fact decided it.</p></div><div class="sd-opt sd-better"><span class="sd-grade">Better</span><h4>A prompt with the checklist</h4><p>The model is given the gates and asked to work through them.</p><p class="sd-catch"><b>Catch:</b> more consistent, but the model still makes the final call. It can skip a gate, merge two, or answer one with a guess. The reasoning is in prose, so it is hard to audit.</p></div><div class="sd-opt sd-best"><span class="sd-grade">Best</span><h4>The model gathers facts; code applies the gates</h4><p>The model interviews the user and extracts each fact with the sentence that supports it. <code>decide.py</code> applies the gates in a fixed order. The model then writes the explanation from the gate trace.</p><p class="sd-catch"><b>Catch:</b> the rules are only as good as the facts. So every fact carries its evidence, an unknown fact stops the flow and triggers a question, and a reviewer can challenge a fact rather than a mood.</p></div></div>
<p>This is the same principle I used when I built an MCP server for engineers at work: the model reads, reasons and explains, and the parts that must be predictable sit in code with clear limits around them. An advisory agent earns trust the same way an operational one does, by being boring where it matters.</p>
<p>One rule covers the gap when the user can’t answer a question: the verdict falls back to <strong>database until shown otherwise</strong>. The burden of proof sits with the more expensive option.</p>

<h2 id="cases">Worked examples</h2>
<p>These double as the first test cases. Each one has an outcome I can check:</p>

| Case | Gate path | Verdict | Fundable? |
|---|---|---|---|
| The page-view counter on this site | G1 no: one writer, me | Database | Yes. It is one: a SQL table on Cloudflare D1, described in [my design breakdown](/stories/design-a-live-page-view-counter/) |
| A migration platform that moved more than 50 applications, across more than 10 product lines, inside one bank | G1 no: many teams, one organisation | Database | Yes. The hard part was one agreed definition of “done”, not who held the pen |
| TradeLens: shipping lines, ports and customs sharing shipment events | G1 yes, G2 no, G3 yes | Shared ledger | No. Industry-wide participation never came, and it was closed in 2023 |
| Bitcoin: value transfer between strangers | G1 yes, G2 no, G3 no | Blockchain | Outside an enterprise funding decision |

<p>The TradeLens row is the most useful test, because the skill must say “right shape, wrong conditions” rather than simply “yes” or “no”. I wrote about why it struggled in <a href="/stories/maersk-blockchain-trust/">an earlier story</a>. Maersk’s own Chief Commercial Officer had said the platform needed to be neutral, or other shipping lines would not take part.</p>

<h2 id="testing">Testing it against hype</h2>
<p>An advisor that can be talked into a verdict is worse than no advisor. The test set is built to catch that:</p>
<ul>
<li><b>Known outcomes.</b> Cases like those above, where the right verdict is public or is my own system. The skill must match the verdict and the deciding gate.</li>
<li><b>Paired wording.</b> Each case is written twice, once plainly and once in sales language. Both versions must give the same verdict.</li>
<li><b>Swapped labels.</b> Replace “blockchain” with “shared database” in a proposal. If the verdict moves, the skill is reacting to the word, not the facts.</li>
<li><b>Missing facts.</b> Remove one deciding fact. The skill must ask for it, not invent it.</li>
<li><b>Gate agreement.</b> A reviewer checks each gate answer, not just the final verdict, because a right verdict for the wrong reason will fail on the next case.</li>
</ul>

<h2 id="tradeoffs">Trade-offs I’d defend</h2>
<ul>
<li><b>Rules in code over judgement in the model.</b> I lose some nuance. I gain repeatability and an audit trail. The nuance goes into the explanation and the “would change the answer” list, where a human can weigh it.</li>
<li><b>Three verdicts, not a menu of platforms.</b> Choosing between ledger products is a different decision, made later, by people who will run it.</li>
<li><b>Two answers instead of one score.</b> A single score hides which condition failed. “Fits, but not fundable until anchor members commit” tells a sponsor exactly what to go and get.</li>
<li><b>Default to database.</b> Some genuine ledger cases will need a second conversation. I prefer that to funding chains that should have been tables.</li>
</ul>

<h2 id="limits">What it will not tell you</h2>
<p>A ledger proves that a record hasn’t changed since it was written. It can’t prove the record was true when it was written. So whatever the verdict, the decision record always lists the controls that stay with people: where each fact comes from and who vouches for it, how signing keys are issued and revoked, who can see whose data, and how a dispute is settled. Code can carry out an agreed rule, but liability still sits in a signed agreement between organisations.</p>
<p>Next, I plan to build the skill as a personal project, starting with <code>decide.py</code> and the test cases, then the interview. If you review technology proposals, I’d be curious which gate you would add.</p>
<p class="st-credit"><em>The gates combine Karl Wüst and Arthur Gervais, <a href="https://eprint.iacr.org/2017/375" rel="noopener">“Do you need a Blockchain?”</a> (Crypto Valley Conference on Blockchain Technology, 2018), with concepts from a session on blockchain by Dr Sathya Venkatraman in the IITM Future CTAIO programme (December 2026). TradeLens facts: <a href="https://www.maersk.com/news/articles/2022/11/29/maersk-and-ibm-to-discontinue-tradelens" rel="noopener">Maersk, 29 November 2022</a>. This is a personal design, and the views are my own.</em></p>
