---
title: "CTEM, risk-based prioritisation and AI-accelerated remediation"
subtitle: "Finding flaws now happens at machine speed. Fixing them still happens at human speed. Closing that gap is an architecture problem."
description: "How Continuous Threat Exposure Management and risk-based vulnerability management work, why remediation is now the bottleneck, and how reusable AI skills and plugins help fix things once and close many."
shelf: field-manual
mode: practice
updated: 2026-12-17
related_stories: [claude-chat-code-cowork-projects-skills, ground-truth-evaluating-agentic-ai, mcp-architecture-decisions]
---

## Concept {#concept}

For years the hard part of vulnerability management was finding the flaws. That has flipped. Scanners, software composition analysis and now AI models find weaknesses faster than ever, and the same tools help attackers turn a disclosure into a working exploit sooner. Patching has not sped up at the same rate. A fix still needs an owner, a code change, tests, a review and a change window. The result is a widening gap between **AI-speed discovery and exploitation** and **human-speed remediation**, and it shows up as backlogs that only grow.

Three ideas, used together, are how I think about closing it.

**Continuous Threat Exposure Management (CTEM)** is the framework Gartner introduced to replace periodic scan-and-report cycles with a continuous loop. It has five stages:

- **Scope.** Decide which part of the attack surface matters most to the business this cycle.
- **Discover.** Find assets and their exposures: vulnerabilities, misconfigurations, weak identities, risky code patterns.
- **Prioritise.** Rank exposures by how likely they are to be used against you and what they would hurt.
- **Validate.** Check that an attack path is real and that the planned fix or control actually breaks it.
- **Mobilise.** Get the fix done, which means owners, workflow and agreement across teams, not just a ticket.

**Risk-based vulnerability management (RBVM)** is the discipline inside the Prioritise stage. Instead of sorting by severity score alone, it asks: is this flaw being exploited in the wild (for example, is it in CISA's Known Exploited Vulnerabilities catalogue, or does it have a high EPSS score)? Is the vulnerable code actually reachable from how we call the library? Is the system exposed to the internet? How critical is the business service it supports? A "critical" score in an unreachable code path can wait. A "medium" in a reachable, exploited, internet-facing service cannot.

**AI-accelerated remediation** targets the Mobilise stage, which is where most programmes stall. Models can draft the code change, explain the finding to the developer who owns it, propose the upgrade path and write the test that proves it. The risk is obvious: a fix generated at machine speed can introduce a new problem at machine speed. So the architecture matters more than the model.

My view is that the bottleneck is no longer knowledge of what is wrong. It is the expertise needed to fix it safely, which sits with a small number of people. Reusable AI skills and plugins are a way to package that expertise once and let every team use it.

## Diagram {#diagram}

<figure class="fm-figure" role="group" aria-labelledby="ctem-cap">
<svg viewBox="0 0 720 380" role="img" aria-label="The five CTEM stages as a continuous loop, and below it a remediation pipeline where a deterministic scanner, a model and a human approver turn converged findings into one fix per root cause">
<defs><marker id="ctem-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#4A78B0"/></marker></defs>
<text x="20" y="24" font-size="11" font-weight="600" letter-spacing="1.6" fill="#4A78B0">THE CTEM LOOP</text>
<rect x="20" y="44" width="120" height="60" rx="16" fill="#fff" stroke="#CED5E0"/>
<text x="80" y="70" text-anchor="middle" font-size="15" font-weight="600" fill="#0F1B31">Scope</text>
<text x="80" y="88" text-anchor="middle" font-size="11" fill="#59627E">what matters most</text>
<rect x="165" y="44" width="120" height="60" rx="16" fill="#fff" stroke="#CED5E0"/>
<text x="225" y="70" text-anchor="middle" font-size="15" font-weight="600" fill="#0F1B31">Discover</text>
<text x="225" y="88" text-anchor="middle" font-size="11" fill="#59627E">AI speed</text>
<rect x="310" y="44" width="120" height="60" rx="16" fill="#0F1B31"/>
<text x="370" y="70" text-anchor="middle" font-size="15" font-weight="600" fill="#fff">Prioritise</text>
<text x="370" y="88" text-anchor="middle" font-size="11" fill="#CED5E0">risk-based (RBVM)</text>
<rect x="455" y="44" width="120" height="60" rx="16" fill="#fff" stroke="#CED5E0"/>
<text x="515" y="70" text-anchor="middle" font-size="15" font-weight="600" fill="#0F1B31">Validate</text>
<text x="515" y="88" text-anchor="middle" font-size="11" fill="#59627E">is the path real?</text>
<rect x="600" y="44" width="100" height="60" rx="16" fill="#0F1B31"/>
<text x="650" y="70" text-anchor="middle" font-size="15" font-weight="600" fill="#fff">Mobilise</text>
<text x="650" y="88" text-anchor="middle" font-size="11" fill="#CED5E0">human speed</text>
<line x1="140" y1="74" x2="162" y2="74" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ctem-ar)"/>
<line x1="285" y1="74" x2="307" y2="74" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ctem-ar)"/>
<line x1="430" y1="74" x2="452" y2="74" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ctem-ar)"/>
<line x1="575" y1="74" x2="597" y2="74" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ctem-ar)"/>
<path d="M650 104 C650 150, 80 150, 80 108" fill="none" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ctem-ar)"/>
<text x="365" y="152" text-anchor="middle" font-size="11.5" fill="#4D5B77">continuous, not quarterly: every fix feeds the next cycle</text>
<text x="20" y="196" font-size="11" font-weight="600" letter-spacing="1.6" fill="#4A78B0">WHERE SKILLS AND PLUGINS CLOSE THE GAP</text>
<rect x="20" y="214" width="120" height="70" rx="16" fill="#fff" stroke="#CED5E0"/>
<text x="80" y="242" text-anchor="middle" font-size="13" font-weight="600" fill="#0F1B31">Many sources</text>
<text x="80" y="260" text-anchor="middle" font-size="11" fill="#59627E">scanners, SCA,</text>
<text x="80" y="274" text-anchor="middle" font-size="11" fill="#59627E">threat models</text>
<rect x="165" y="214" width="120" height="70" rx="16" fill="#fff" stroke="#CED5E0"/>
<text x="225" y="242" text-anchor="middle" font-size="13" font-weight="600" fill="#0F1B31">Converge</text>
<text x="225" y="260" text-anchor="middle" font-size="11" fill="#59627E">dedupe, group by</text>
<text x="225" y="274" text-anchor="middle" font-size="11" fill="#59627E">root cause</text>
<rect x="310" y="214" width="120" height="70" rx="16" fill="#fff" stroke="#CED5E0"/>
<text x="370" y="242" text-anchor="middle" font-size="13" font-weight="600" fill="#0F1B31">Scanner</text>
<text x="370" y="260" text-anchor="middle" font-size="11" fill="#59627E">deterministic rules</text>
<text x="370" y="274" text-anchor="middle" font-size="11" fill="#59627E">find candidates</text>
<rect x="455" y="214" width="120" height="70" rx="16" fill="rgba(74,120,176,.08)" stroke="#4A78B0"/>
<text x="515" y="242" text-anchor="middle" font-size="13" font-weight="600" fill="#0F1B31">Model</text>
<text x="515" y="260" text-anchor="middle" font-size="11" fill="#59627E">confirms, adds context,</text>
<text x="515" y="274" text-anchor="middle" font-size="11" fill="#59627E">drafts the fix</text>
<rect x="600" y="214" width="100" height="70" rx="16" fill="#0F1B31"/>
<text x="650" y="242" text-anchor="middle" font-size="13" font-weight="600" fill="#fff">Human</text>
<text x="650" y="260" text-anchor="middle" font-size="11" fill="#CED5E0">approves</text>
<text x="650" y="274" text-anchor="middle" font-size="11" fill="#CED5E0">before change</text>
<line x1="140" y1="249" x2="162" y2="249" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ctem-ar)"/>
<line x1="285" y1="249" x2="307" y2="249" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ctem-ar)"/>
<line x1="430" y1="249" x2="452" y2="249" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ctem-ar)"/>
<line x1="575" y1="249" x2="597" y2="249" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ctem-ar)"/>
<path d="M165 300 V306 H700 V300" fill="none" stroke="#4A78B0" stroke-width="1.4"/>
<rect x="165" y="316" width="535" height="46" rx="14" fill="#fff" stroke="#4A78B0" stroke-dasharray="5 4"/>
<text x="432" y="334" text-anchor="middle" font-size="12.5" font-weight="600" fill="#0F1B31">Packaged as a reusable skill or plugin: versioned, evaluated, read-only by default</text>
<text x="432" y="351" text-anchor="middle" font-size="11" fill="#59627E">one fix per root cause closes many findings, in every team that installs it</text>
</svg>
<figcaption id="ctem-cap">CTEM gives the loop. RBVM decides the order. Skills and plugins make the Mobilise stage repeatable, so expert judgement runs at the speed of discovery while a human still owns each change.</figcaption>
</figure>

## Where I used it {#practice}

Writing reusable skills and plugins is what brought me into vulnerability management. I didn't start as a security specialist. I started by packaging engineering judgement as tools that AI assistants could run, and found that the same pattern fits the remediation problem almost exactly.

**Converging the picture first.** In my current role at J.P. Morgan I merged three separate security sources into one view. Two findings changed the plan. About **60%** of static-analysis findings had no tracked equivalent, so part of the exposure was not being tracked at all. And **73%** of findings came from just **20 repeated root causes**. That turned a long list of individual tickets into a "fix once, close many" plan: twenty well-made fixes instead of one ticket per finding. In CTEM terms, that is Discover and Prioritise feeding a much smaller, much sharper Mobilise.
{% comment %}TO ADD (only if cleared): how many of the 20 root causes are fixed so far, or how much of the backlog closed.{% endcomment %}

**A plugin that finds, confirms and fixes, with a human in the loop.** I built a Claude Code plugin in Python that reviews agentic and MCP projects against a rule catalogue. It follows the pipeline in the diagram: a deterministic scanner finds candidate issues, the model confirms them and explains them in context, and fixes are applied only after a person approves. Before trusting it, I measured it: LLM evals show **16 of 16** correct on trigger accuracy, meaning the plugin activates when it should and stays quiet when it shouldn't.
{% comment %}TO ADD: which kinds of security issues the rule catalogue covers (e.g. secrets, injection, dependency risks); how many teams or repositories use it; time from finding to fix before and after.{% endcomment %}

**A skill that reports before it acts.** I also wrote an umbrella orchestration skill that covers security, platform insight, usage and delivery-status reporting. It is read-only by default and publishes only after confirmation. In a regulated environment that default is the point: an assistant that can see the whole security posture should not be able to change it on its own.
{% comment %}TO ADD: what the security part of the skill does (e.g. pulls findings, groups by root cause, drafts remediation summaries).{% endcomment %}

**Breaking upgrades, proven rather than feared.** One of the hardest remediation cases is a fix that needs a major library version that breaks backward compatibility. I took our MCP server through a major SDK upgrade, from 1.x to 2.x, proved it against a pre-upgrade baseline, and remediated the threat-model, container and open-source findings along the way. The baseline is what made the upgrade safe to approve.

## Trade-offs I'd defend {#tradeoffs}

**Deterministic first, model second.** Rules and scanners are cheap, fast, repeatable and easy to audit. Models are good at judgement and context but cost more and can be wrong in new ways. Letting the scanner find candidates and the model confirm them gives precision without asking the model to search everything, and it leaves a trail an auditor can follow.

**Fix root causes, not findings.** A ticket per finding feels thorough and produces backlogs that never shrink. Grouping by root cause means fewer, better fixes, each one reviewed properly. The cost is upfront analysis to find the pattern, and it pays back quickly.

**Keep the human approval, remove the toil around it.** The slow part of remediation is rarely the decision. It is finding the owner, understanding the finding, writing the change and the test. AI can do most of that. The approval stays with a person who owns the system, especially in financial services, where an unreviewed change is a risk of its own.

**Exploitability over severity, with a floor.** Ranking by real-world exploitation and reachability focuses effort where attackers are. I would still keep hard rules that override the ranking: a known-exploited flaw in an internet-facing system is fixed now, whatever its score.

**Skills over one-off prompts.** A good prompt helps one person once. A skill or plugin is versioned, tested with evals, reviewed like code and installed by every team that needs it. That is how one expert's way of fixing a problem becomes the organisation's default.

**Read-only by default.** Any assistant with security context should start with the least power it needs. Reporting, explaining and drafting are safe defaults. Changing code or configuration needs an explicit step, and that step is where governance lives.

## Questions I'd ask in a design review {#questions}

<details class="fm-q"><summary>Why isn't the CVSS score enough to decide what to fix first?</summary><div>
<p>CVSS describes how bad a flaw could be in general, not how likely it is to hurt you. Most high-scoring vulnerabilities are never exploited, and many sit in code your application never calls. Risk-based prioritisation adds the missing context: evidence of exploitation in the wild, reachability, exposure to the internet and the business criticality of the system. The score is one input, not the ranking.</p>
</div></details>

<details class="fm-q"><summary>How do you stop an AI-generated fix from introducing a new problem?</summary><div>
<p>Treat it like any other change, with more checks rather than fewer. The fix comes with a test that fails before and passes after, it runs through the normal pipeline and security scans, and a person who owns the code approves it. Keep the model's job narrow: confirm a finding the scanner raised and propose a change, never make unreviewed changes across many systems at once.</p>
</div></details>

<details class="fm-q"><summary>What do you do when the only fix is a major upgrade that breaks backward compatibility?</summary><div>
<p>First check whether the vulnerable path is reachable, because that decides the urgency. If it is, capture a baseline of current behaviour, upgrade, and prove the new version against it, so the risk is measured rather than guessed. If the upgrade can't happen in time, use compensating controls, such as blocking the vulnerable input, isolating the component or adding detection, and record the exception with an owner and a date.</p>
</div></details>

<details class="fm-q"><summary>How do you know a CTEM programme is working?</summary><div>
<p>Measure outcomes, not activity. Useful signals are time to remediate for exposures that are actually exploitable, the age of the backlog rather than its size, how often the same root cause comes back, and the share of findings with a named owner. A falling count of scan results can just mean someone tuned the scanner.</p>
</div></details>

<details class="fm-q"><summary>How do you know a remediation skill or plugin fires when it should?</summary><div>
<p>Write evals before trusting it. Build a set of cases where it should activate and cases where it shouldn't, and check both, because a tool that fires too often is ignored and one that misses is dangerous. Keep the evals in the repository and run them on every change to the skill, the same way you would run unit tests on code.</p>
</div></details>
