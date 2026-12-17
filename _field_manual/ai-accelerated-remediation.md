---
title: "Closing the patch gap: skills and plugins for AI-speed remediation"
subtitle: "AI finds and weaponises flaws in hours. Most fixes still move at the speed of a ticket queue."
description: "How Continuous Threat Exposure Management (CTEM) and risk-based vulnerability management (RBVM) change what gets fixed first, and how reusable agent skills and plugins move remediation closer to the speed of discovery."
shelf: agentic-systems-lab
mode: practice
updated: 2026-12-17
related_stories: [mcp-architecture-decisions, task-decomposition-reliable-agentic-systems]
---

## Concept {#concept}

Vulnerability work used to have a rough balance. Researchers found flaws at human speed, attackers turned them into exploits at human speed, and defenders patched at human speed. AI has broken that balance on one side. Models now help find new flaws in real code, read a fix and work back to the bug it closed, and turn a public advisory into a working exploit much faster than before. Patching has not sped up in the same way. A typical fix still waits for triage, an owner, a change window and a test cycle.

That widening gap between **AI-speed discovery and human-speed remediation** is the problem. Two ideas frame the answer.

**Continuous Threat Exposure Management (CTEM)** is the framework Gartner named for running exposure work as a continuous loop instead of a periodic scan and a long report. It has five stages:

- **Scoping.** Decide which part of the attack surface matters most to the business right now.
- **Discovery.** Find the assets, flaws, misconfigurations and identities in that scope, including the ones no scanner lists.
- **Prioritisation.** Rank what was found by real risk, not by count.
- **Validation.** Check that an attacker could actually use it, and that the planned fix would work.
- **Mobilisation.** Get the fix owned, approved and shipped, which is where most programmes stall.

**Risk-based vulnerability management (RBVM)** is the prioritisation stage done properly. A CVSS score describes how bad a flaw could be in general. RBVM asks how likely it is to be used against *this* system, and what it would cost if it were. The usual signals are:

- **Exploitability:** is it on CISA's Known Exploited Vulnerabilities list, and what does the EPSS score say about the chance of exploitation in the next 30 days?
- **Reachability:** does our code actually call the vulnerable function, or does the library just sit in the dependency tree?
- **Exposure:** is the asset internet-facing, and what controls sit in front of it?
- **Business criticality:** what does the asset hold or run, and who depends on it?

A team that patches by CVSS alone spends weeks on "critical" findings that nothing can reach, while a "medium" flaw on an exposed, exploited path waits. RBVM turns a backlog of thousands into a short list that matters.

## Diagram {#diagram}

<figure class="fm-figure" role="group" aria-labelledby="ctem-cap">
<svg viewBox="0 0 720 380" role="img" aria-label="The CTEM loop of scoping, discovery, prioritisation, validation and mobilisation, with reusable agent skills and plugins speeding up prioritisation, validation and mobilisation, and a human approval gate before any fix ships">
<defs><marker id="ct-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#4A78B0"/></marker></defs>
<text x="20" y="24" font-size="11" font-weight="600" letter-spacing="1.6" fill="#4A78B0">THE CTEM LOOP</text>
<rect x="20" y="44" width="120" height="58" rx="16" fill="#fff" stroke="#CED5E0"/>
<text x="80" y="70" text-anchor="middle" font-size="14" font-weight="600" fill="#0F1B31">Scoping</text>
<text x="80" y="88" text-anchor="middle" font-size="11" fill="#59627E">what matters now</text>
<rect x="160" y="44" width="120" height="58" rx="16" fill="#fff" stroke="#CED5E0"/>
<text x="220" y="70" text-anchor="middle" font-size="14" font-weight="600" fill="#0F1B31">Discovery</text>
<text x="220" y="88" text-anchor="middle" font-size="11" fill="#59627E">scanners + more</text>
<rect x="300" y="44" width="120" height="58" rx="16" fill="#0F1B31"/>
<text x="360" y="70" text-anchor="middle" font-size="14" font-weight="600" fill="#fff">Prioritisation</text>
<text x="360" y="88" text-anchor="middle" font-size="11" fill="#CED5E0">RBVM</text>
<rect x="440" y="44" width="120" height="58" rx="16" fill="#0F1B31"/>
<text x="500" y="70" text-anchor="middle" font-size="14" font-weight="600" fill="#fff">Validation</text>
<text x="500" y="88" text-anchor="middle" font-size="11" fill="#CED5E0">can it be used?</text>
<rect x="580" y="44" width="120" height="58" rx="16" fill="#0F1B31"/>
<text x="640" y="70" text-anchor="middle" font-size="14" font-weight="600" fill="#fff">Mobilisation</text>
<text x="640" y="88" text-anchor="middle" font-size="11" fill="#CED5E0">fix shipped</text>
<line x1="140" y1="73" x2="157" y2="73" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ct-ar)"/>
<line x1="280" y1="73" x2="297" y2="73" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ct-ar)"/>
<line x1="420" y1="73" x2="437" y2="73" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ct-ar)"/>
<line x1="560" y1="73" x2="577" y2="73" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ct-ar)"/>
<path d="M640 102 C640 140, 80 140, 80 106" fill="none" stroke="#4A78B0" stroke-width="1.4" stroke-dasharray="5 4" marker-end="url(#ct-ar)"/>
<text x="360" y="142" text-anchor="middle" font-size="11.5" fill="#4D5B77">continuous: every fix and every new advisory restarts the loop</text>
<text x="20" y="184" font-size="11" font-weight="600" letter-spacing="1.6" fill="#4A78B0">WHERE SKILLS AND PLUGINS SIT</text>
<rect x="300" y="198" width="400" height="104" rx="18" fill="rgba(74,120,176,.08)" stroke="#4A78B0"/>
<rect x="316" y="212" width="118" height="76" rx="12" fill="#fff" stroke="#CED5E0"/>
<text x="375" y="238" text-anchor="middle" font-size="12.5" font-weight="600" fill="#0F1B31">Deterministic</text>
<text x="375" y="254" text-anchor="middle" font-size="12.5" font-weight="600" fill="#0F1B31">scanner</text>
<text x="375" y="274" text-anchor="middle" font-size="11" fill="#59627E">finds candidates</text>
<line x1="434" y1="250" x2="446" y2="250" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ct-ar)"/>
<rect x="450" y="212" width="118" height="76" rx="12" fill="#fff" stroke="#CED5E0"/>
<text x="509" y="238" text-anchor="middle" font-size="12.5" font-weight="600" fill="#0F1B31">Model confirms</text>
<text x="509" y="254" text-anchor="middle" font-size="12.5" font-weight="600" fill="#0F1B31">and groups</text>
<text x="509" y="274" text-anchor="middle" font-size="11" fill="#59627E">by root cause</text>
<line x1="568" y1="250" x2="580" y2="250" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ct-ar)"/>
<rect x="584" y="212" width="100" height="76" rx="12" fill="#0F1B31"/>
<text x="634" y="238" text-anchor="middle" font-size="12.5" font-weight="600" fill="#fff">Human</text>
<text x="634" y="254" text-anchor="middle" font-size="12.5" font-weight="600" fill="#fff">approval</text>
<text x="634" y="274" text-anchor="middle" font-size="11" fill="#CED5E0">before any fix</text>
<line x1="360" y1="104" x2="360" y2="194" stroke="#4A78B0" stroke-width="1.2" stroke-dasharray="3 4"/>
<line x1="500" y1="104" x2="500" y2="194" stroke="#4A78B0" stroke-width="1.2" stroke-dasharray="3 4"/>
<line x1="634" y1="104" x2="634" y2="194" stroke="#4A78B0" stroke-width="1.2" stroke-dasharray="3 4"/>
<rect x="20" y="198" width="256" height="104" rx="18" fill="#fff" stroke="#CED5E0"/>
<text x="148" y="226" text-anchor="middle" font-size="12.5" font-weight="600" fill="#0F1B31">Packaged once, reused by many</text>
<text x="148" y="250" text-anchor="middle" font-size="11.5" fill="#59627E">rule catalogue + instructions</text>
<text x="148" y="268" text-anchor="middle" font-size="11.5" fill="#59627E">+ evals, installed like a tool</text>
<text x="148" y="286" text-anchor="middle" font-size="11.5" fill="#59627E">read-only by default</text>
<line x1="276" y1="250" x2="296" y2="250" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#ct-ar)"/>
<text x="360" y="338" text-anchor="middle" font-size="12" fill="#4D5B77">Speed comes from reuse and from cheap, repeatable checks.</text>
<text x="360" y="356" text-anchor="middle" font-size="12" fill="#4D5B77">Safety comes from the scanner, the evals and the approval gate.</text>
</svg>
<figcaption id="ctem-cap">Agents don't replace the CTEM loop. They shorten the three slow stages, and a person still approves every change.</figcaption>
</figure>

## Where I used it {#practice}

My way into vulnerability management was through reusable skills and plugins for AI coding assistants. They turned out to fit the slowest part of the problem.

The first was a **Claude Code plugin, written in Python, that reviews agentic and MCP projects against a rule catalogue**. It works in three steps. A deterministic scanner finds candidate problems, the model confirms or rejects each one with the surrounding code in view, and a fix is applied only after a person approves it. I tested it with LLM evals before anyone relied on it, and it scored **16 out of 16 on trigger accuracy**: it fired when it should and stayed quiet when it shouldn't. Because it ships as a plugin, any engineer can install the same checks instead of each team writing its own.

The second was an **umbrella orchestration skill** that pulls together security, platform insight, usage and delivery-status reporting. It is read-only by default and publishes only after confirmation, which is the right default for anything that touches security data.

Working this way changed how I looked at security findings. When I **merged three separate security sources** into one view, **73% of the findings traced back to 20 repeated root causes**. That turned a long list of tickets into a "fix once, close many" plan: fix the shared pattern, and dozens of findings close together. It is RBVM's core idea in practice, and it is the kind of grouping an agent with the right skill can do in minutes.

That work led me to **lead a group of experts on a firm-wide initiative for safer, faster vulnerability remediation**. The problems we look at are the ones the whole industry is facing as AI speeds up discovery, and skills and plugins are one of the ways I think remediation can start to keep up.

## Trade-offs I'd defend {#tradeoffs}

**Scanner first, model second.** A deterministic scanner is cheap, repeatable and explainable, but noisy. A model is good at judging context, but slower and can be wrong. Letting the scanner find candidates and the model confirm them gives you the recall of the first and the judgement of the second, and the scanner's output is an audit trail you can show a reviewer.

**Prioritise by exploitability and reachability, not by severity alone.** A CVSS 9.8 in a library your code never calls is less urgent than a CVSS 6.5 on an exposed path that is already being exploited. I'd rather ship ten fixes that close real attack paths than fifty that close theoretical ones.

**Fix root causes, not findings.** Twenty patterns behind most of a backlog is a common shape. Fixing the pattern in a shared module or a golden-path template closes many findings at once and stops them coming back. Closing findings one by one keeps the backlog full forever.

**Package expertise as a skill, not a wiki page.** A wiki page asks every engineer to read, remember and apply it. A skill or plugin carries the rules, the instructions and the evals together, and runs the same way every time. It can be versioned, reviewed and tested like code, so improving it improves every team that uses it.

**Keep a person on the approval step.** AI can draft a fix in seconds, but a fix that breaks a payment flow is worse than the vulnerability. Read-only by default, approval before any change, and a full trail of what was proposed and why: that is what lets a regulated organisation use AI speed without giving up control.

**Evals before trust.** A skill that triggers on the wrong code wastes reviewers' time and soon gets ignored. Measuring when it fires and when it stays quiet, before release and after each change, is what makes engineers willing to rely on it.

## Questions I'd ask in a design review {#questions}

<details class="fm-q"><summary>How do you decide which vulnerabilities to fix first?</summary><div>
<p>Start with what is being exploited (CISA KEV) and what is likely to be (EPSS), then filter by reachability: does our code actually reach the vulnerable function? Weight what is left by exposure and by the business criticality of the asset. CVSS is an input, not the ranking.</p>
</div></details>

<details class="fm-q"><summary>What stops an AI-generated fix from breaking production?</summary><div>
<p>The same things that stop a human fix: tests, a staged rollout and a reviewer. On top of that, the agent should work read-only by default, propose changes as a pull request, explain why each change is needed, and never merge on its own. Where an upgrade breaks backward compatibility, the fix needs a migration plan, not just a version bump.</p>
</div></details>

<details class="fm-q"><summary>How do you know the skill or plugin is finding the right things?</summary><div>
<p>Evals. Keep a labelled set of cases where it should fire and where it should not, run it on every change to the skill, and track precision and recall over time. Review a sample of real findings by hand, and feed the misses back into the test set.</p>
</div></details>

<details class="fm-q"><summary>What about flaws no scanner knows about yet?</summary><div>
<p>Scanners that match against public advisories will miss undisclosed and zero-day flaws by design. That is where the CTEM discovery and validation stages matter: look for risky patterns and behaviour, not only known CVE identifiers, and test whether an attacker could actually use what you found. AI helps here too, but its findings need the same validation as anyone else's.</p>
</div></details>

<details class="fm-q"><summary>How do you measure whether remediation is keeping up?</summary><div>
<p>Track time from disclosure to fix for exploited and reachable flaws, not the total count of open findings. Add the share of findings closed by root-cause fixes, how many reopen, and how long fixes wait for approval. If mean time to remediate for the flaws that matter is falling, the programme is working, whatever the raw backlog says.</p>
</div></details>
