---
title: "TOGAF ADM in Practice: How Does an Architecture Survive Delivery?"
subtitle: "The ADM diagram explained phase by phase, then applied to a database migration platform."
date: 2026-12-31
series: enterprise-architecture
tags: ["TOGAF", "Enterprise architecture", "Architecture", "Governance", "Migration"]
description: "The TOGAF ADM diagram explained phase by phase by an enterprise architect: gap analysis, transition architectures, governance and change, applied to a migration platform."
full_text: true
hook: >-
  A database can move to the cloud with no downtime and not a row lost, and the enterprise can still be no better off. The next team starts from nothing. The knowledge stays with the people who did the work. The hundredth migration costs as much as the first. In 2024 and 2025 I helped build a platform meant to change that, and the hardest questions it raised had very little to do with databases.
questions:
  - q: "Where should an architect enter the ADM?"
    a: "At the phase where the uncertainty is. For a migration platform that was Phase B, because the open question was who would do the migrating, and not which service would copy the data."
  - q: "What makes a transition architecture worth funding?"
    a: "It has to deliver value on its own. If the programme stopped there, the enterprise should still be better off than when it started."
  - q: "When does a change justify a new ADM cycle?"
    a: "When it alters the vision or the principles underneath the design. A change that only refines how the design is delivered can be handled as an update."
burning: "What does the ADM give an enterprise that a well-run delivery plan does not?"
plot: >-
  I’m TOGAF 9 certified, and I’ve applied the ideas in the ADM throughout my career, tailored to the work in front of me. So please read the phases below as a lens and not as a project plan. I’ll start with the ADM diagram and walk round it. Then I’ll use the migration platform to show where each phase earns its place, what I’d spend time on, and what I’d keep light.
climax: >-
  **A line of reasoning that can be reopened.** A delivery plan records what will be done and when. The ADM records why: which business outcome, which principle, which gap, which trade-off. When the engine, the vendor or the strategy changes, a plan has to be rewritten. An architecture with its reasoning intact can be re-entered at exactly the point where the assumption broke. That’s how it survives delivery, and it’s the reason I still think in this method when nobody in the room is using its vocabulary.
---

## The loop, and what each phase is accountable for

The Architecture Development Method is the core of TOGAF. A Preliminary Phase sets up the architecture capability, eight phases run from vision to change management, and requirements management sits at the centre, feeding all of them.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 525" role="img" aria-label="The ADM as a loop. Preliminary leads into A, Vision. Then B Business, C Data and applications, D Technology, E Opportunities and solutions, F Migration planning, G Implementation governance and H Change management, which leads back to A. Requirements sit in the middle, joined to every phase." xmlns="http://www.w3.org/2000/svg"><defs><marker id="adm-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<ellipse cx="360" cy="300" rx="255" ry="185" class="sd-e"/>
<path class="sd-e" d="M360,62 V90"/>
<path class="sd-e sd-dash" d="M360,300 L360,115"/>
<path class="sd-e sd-dash" d="M360,300 L540,169"/>
<path class="sd-e sd-dash" d="M360,300 L615,300"/>
<path class="sd-e sd-dash" d="M360,300 L540,431"/>
<path class="sd-e sd-dash" d="M360,300 L360,485"/>
<path class="sd-e sd-dash" d="M360,300 L180,431"/>
<path class="sd-e sd-dash" d="M360,300 L105,300"/>
<path class="sd-e sd-dash" d="M360,300 L180,169"/>
<g class="sd-n sd-client"><rect x="281" y="90" width="158" height="50" rx="12"/><text x="360" y="111" class="sd-t">A. Vision</text><text x="360" y="128" class="sd-s">outcome and scope</text></g>
<g class="sd-n sd-store"><rect x="461" y="144" width="158" height="50" rx="12"/><text x="540" y="165" class="sd-t">B. Business</text><text x="540" y="182" class="sd-s">operating model</text></g>
<g class="sd-n sd-store"><rect x="536" y="275" width="158" height="50" rx="12"/><text x="615" y="296" class="sd-t">C. Data and apps</text><text x="615" y="313" class="sd-s">information systems</text></g>
<g class="sd-n sd-store"><rect x="461" y="406" width="158" height="50" rx="12"/><text x="540" y="427" class="sd-t">D. Technology</text><text x="540" y="444" class="sd-s">platforms, standards</text></g>
<g class="sd-n sd-guard"><rect x="281" y="460" width="158" height="50" rx="12"/><text x="360" y="481" class="sd-t">E. Opportunities</text><text x="360" y="498" class="sd-s">and solutions</text></g>
<g class="sd-n sd-guard"><rect x="101" y="406" width="158" height="50" rx="12"/><text x="180" y="427" class="sd-t">F. Migration plan</text><text x="180" y="444" class="sd-s">sequence and value</text></g>
<g class="sd-n sd-edge"><rect x="26" y="275" width="158" height="50" rx="12"/><text x="105" y="296" class="sd-t">G. Governance</text><text x="105" y="313" class="sd-s">conformance</text></g>
<g class="sd-n sd-edge"><rect x="101" y="144" width="158" height="50" rx="12"/><text x="180" y="165" class="sd-t">H. Change</text><text x="180" y="182" class="sd-s">keep it relevant</text></g>
<g class="sd-n sd-client"><rect x="281" y="12" width="158" height="50" rx="12"/><text x="360" y="33" class="sd-t">Preliminary</text><text x="360" y="50" class="sd-s">capability and principles</text></g>
<g class="sd-n sd-ext"><rect x="275" y="272" width="170" height="56" rx="12"/><text x="360" y="296" class="sd-t">Requirements</text><text x="360" y="313" class="sd-s">in touch with every phase</text></g>
</svg><figcaption>The ADM, with the concern each phase is accountable for. Colours mark the four groups that iterate together.</figcaption></figure>

The Open Group describes it as [iterative, with no required waterfall and no fixed order once a cycle has started](https://pubs.opengroup.org/pocket-guides/togaf-pocket-guide/main/chap06.html). The 10th Edition went as far as [removing the arrowheads](https://pubs.opengroup.org/architecture/w212) between the phases. I read the phases as four groups that iterate at their own pace: establishing the capability and the vision, developing the architecture, planning the transition, and governing the result.

### Reading the diagram, phase by phase

Start at the top and go clockwise. For each phase, I’ve given its purpose, its main outputs in [TOGAF’s terms](https://pubs.opengroup.org/pocket-guides/togaf-pocket-guide/main/chap07.html), and what I look for before moving on.

**Preliminary: prepare the capability.** It sits outside the circle because it isn’t repeated for every project. It sets the principles, the tailored framework and the organisation model for architecture. *I look for* agreed decision rights. Without them, every later phase has to negotiate its own authority.

**A. Architecture Vision: agree the outcome and the scope.** It produces the vision itself and the Statement of Architecture Work, which acts as the agreement between sponsor and architects. *I look for* a sponsor who can describe the outcome without naming a product.

**B. Business Architecture: design how the enterprise needs to operate.** It adds the business view to the Architecture Definition Document, and measurable requirements to the Architecture Requirements Specification. *I look for* changes in roles and ownership, since those shape every phase that follows.

**C. Information Systems Architectures: design the data and the applications.** The two can be developed in sequence or side by side. *I look for* one accountable owner for each important data entity.

**D. Technology Architecture: design the platforms that support it.** It completes the four domains. *I look for* choices that trace back to a requirement from B or C, and I question the ones that don’t.

**E. Opportunities and Solutions: turn gaps into deliverable work.** This is the first phase directly concerned with implementation. Solution Building Blocks appear here, along with the first version of the roadmap and any transition architectures. *I look for* an honest comparison of building, buying and reusing.

**F. Migration Planning: put the work in order.** It finalises the Implementation and Migration Plan with cost, value and sequence. *I look for* early work that removes uncertainty.

**G. Implementation Governance: keep delivery and architecture aligned.** It works through Architecture Contracts and compliance assessments. *I look for* controls that are part of the delivery route.

**H. Architecture Change Management: keep the architecture relevant.** It assesses change requests and decides whether a new cycle is needed. The line from H back to A is what makes the diagram a loop. *I look for* evidence that the architecture is still being used.

**Requirements Management: the centre.** It isn’t a step. It’s a continuous process that receives requirements from every phase and passes changes back to them. The spokes in the diagram matter as much as the ring: a constraint discovered in D can reopen a decision made in B. *I look for* a requirement that has changed since the start. If none has, I doubt that anyone is recording them.

<details class="fm-q"><summary>Which phases iterate together?</summary><div><p>Preliminary and A iterate to establish the capability and the mandate. B, C and D iterate to develop the architecture, often more than once. E and F iterate until the transition is affordable and agreed. G and H run for as long as the architecture is in use. The colours in the diagram mark these four groups.</p></div></details>

## Setting the scope

Scope shapes how much of each phase is needed. TOGAF asks for it in [four dimensions](https://pubs.opengroup.org/togaf-standard/adm/chap01.html): breadth, depth, time period and architecture domains. In my experience depth is the one that gets away from people. The useful level of detail is the least that lets the next decision be made safely.

<details class="fm-q"><summary>How do I tailor the ADM without weakening it?</summary><div><p>I tailor the deliverables freely and the reasoning hardly at all. Two phases can share a page, and a formal document can become a decision record. What I keep is the trace from requirement to principle to decision to work package, because that’s what makes the architecture auditable later.</p></div></details>

## Vision: naming the outcome and not the technology

The database platform was built on AWS Database Migration Service. It would have been natural to frame the vision around that. But “migrate databases with DMS” is a solution. It says nothing about what the enterprise will be able to do afterwards.

The framing I find more useful is a capability: *any application team can move a live database to a different engine, safely, without waiting for a central team.* Three things follow from it. It names who acts. It sets the quality bar, with zero downtime and full data integrity. And it would still be true if the underlying service were replaced.

That’s the test I apply to any Phase A statement. If changing the product would invalidate the vision, it was a procurement decision and not a vision.

## Business architecture is where the real decision was

Phase B is often treated as a formality in infrastructure work. Here it held the most consequential choice: the move from programme-led delivery to a self-service internal platform.

In a programme, a central team performs each migration. It keeps control, and it becomes the queue. On a platform, application teams run their own migrations, and the central team’s product is the route they follow. This changes roles, support, funding conversations and accountability. No technology decision made later could have compensated for getting it wrong.

Phases C and D then become much narrower. The data questions are about equivalence between engines, change capture and validation. The application question is how the workflow is orchestrated. The technology question is what to standardise so that every migration is built the same way. [The field note on the platform](/field-manual/cdc-database-migration/) covers those choices in detail.

<details class="fm-q"><summary>Baseline first or target first?</summary><div><p>TOGAF <a href="https://pubs.opengroup.org/togaf-standard/applying-the-adm/chap02.html">allows both</a>. I start from the baseline when hidden dependencies are the main risk, as they are in a heterogeneous migration. I start from the target when the operating model itself is changing and a detailed baseline would only anchor the discussion to the past. Work like this needs some of each: the target first for the operating model, and the baseline first for each database.</p></div></details>

## Gap analysis: the discipline I’d defend first

If I could keep one ADM technique, it would be [gap analysis](https://pubs.opengroup.org/architecture/togaf9-doc/m/chap23.html). Set the baseline building blocks against the target ones. Mark what carries over, what’s new and what’s eliminated. Then account for every item that has no counterpart.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 236" role="img" aria-label="An illustrative gap matrix for a migration platform. The central delivery team takes a new role. Hand-built replication and manual checks are replaced and their elimination is agreed. Stored code would disappear from the target, and nobody has explained why." xmlns="http://www.w3.org/2000/svg"><defs><marker id="gap-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<text x="228" y="32" class="sd-s">Self-service workflow</text>
<text x="364" y="32" class="sd-s">Shared patterns</text>
<text x="500" y="32" class="sd-s">Automated validation</text>
<text x="636" y="32" class="sd-s">Eliminated</text>
<text x="148" y="75" class="sd-el" text-anchor="end">Central delivery team</text>
<rect x="164" y="52" width="128" height="36" rx="8" fill="#eaf1fb" stroke="#4A78B0"/>
<text x="228" y="75" class="sd-t">new role</text>
<rect x="300" y="52" width="128" height="36" rx="8" fill="none" stroke="#d5dbe6"/>
<rect x="436" y="52" width="128" height="36" rx="8" fill="none" stroke="#d5dbe6"/>
<rect x="572" y="52" width="128" height="36" rx="8" fill="none" stroke="#d5dbe6"/>
<text x="148" y="119" class="sd-el" text-anchor="end">Hand-built replication</text>
<rect x="164" y="96" width="128" height="36" rx="8" fill="none" stroke="#d5dbe6"/>
<rect x="300" y="96" width="128" height="36" rx="8" fill="#e8f6ef" stroke="#3fa576"/>
<text x="364" y="119" class="sd-t">replaced</text>
<rect x="436" y="96" width="128" height="36" rx="8" fill="none" stroke="#d5dbe6"/>
<rect x="572" y="96" width="128" height="36" rx="8" fill="#f2f4f8" stroke="#a6b0c3"/>
<text x="636" y="119" class="sd-t">agreed</text>
<text x="148" y="163" class="sd-el" text-anchor="end">Manual checks</text>
<rect x="164" y="140" width="128" height="36" rx="8" fill="none" stroke="#d5dbe6"/>
<rect x="300" y="140" width="128" height="36" rx="8" fill="none" stroke="#d5dbe6"/>
<rect x="436" y="140" width="128" height="36" rx="8" fill="#e8f6ef" stroke="#3fa576"/>
<text x="500" y="163" class="sd-t">replaced</text>
<rect x="572" y="140" width="128" height="36" rx="8" fill="#f2f4f8" stroke="#a6b0c3"/>
<text x="636" y="163" class="sd-t">agreed</text>
<text x="148" y="207" class="sd-el" text-anchor="end">Stored code</text>
<rect x="164" y="184" width="128" height="36" rx="8" fill="none" stroke="#d5dbe6"/>
<rect x="300" y="184" width="128" height="36" rx="8" fill="none" stroke="#d5dbe6"/>
<rect x="436" y="184" width="128" height="36" rx="8" fill="none" stroke="#d5dbe6"/>
<rect x="572" y="184" width="128" height="36" rx="8" fill="#fbe3e1" stroke="#e0675f"/>
<text x="636" y="207" class="sd-t">unexplained</text>
</svg><figcaption>An illustrative gap matrix. Baseline on the left, target across the top. The red cell is an omission that nobody has accounted for.</figcaption></figure>

This is an illustration, not a record of the project, but the red cell is a real pattern. Data movement gets the attention, because it’s visible and measurable. The code that lives inside the database, in stored procedures, functions and triggers, is easier to miss. It holds business rules that may be written down nowhere else, and in a cross-engine move it doesn’t come across by itself.

The value of the matrix is that it treats an accidental omission and a deliberate elimination as different things, and asks for a name beside each one. A target-state diagram can’t do that. It shows what’s present and is silent about what’s missing.

## Transition architectures: each one has to stand alone

Phases E and F turn gaps into work packages and put them in order. The concept I value most here is the transition architecture, a deliberate and stable state between baseline and target.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 136" role="img" aria-label="From left to right: a programme-led baseline, a first transition with tested patterns, a second with automated build, and a self-service target." xmlns="http://www.w3.org/2000/svg"><defs><marker id="tr-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="10" y="30" width="150" height="62" rx="12"/><text x="85" y="57" class="sd-t">Baseline</text><text x="85" y="74" class="sd-s">programme-led</text></g>
<g class="sd-n sd-store"><rect x="198" y="30" width="150" height="62" rx="12"/><text x="273" y="57" class="sd-t">Transition 1</text><text x="273" y="74" class="sd-s">tested patterns</text></g>
<g class="sd-n sd-store"><rect x="386" y="30" width="150" height="62" rx="12"/><text x="461" y="57" class="sd-t">Transition 2</text><text x="461" y="74" class="sd-s">automated build</text></g>
<g class="sd-n sd-guard"><rect x="574" y="30" width="136" height="62" rx="12"/><text x="642" y="57" class="sd-t">Target</text><text x="642" y="74" class="sd-s">self-service</text></g>
<path class="sd-e" d="M160,61 H196" marker-end="url(#tr-a)"/>
<path class="sd-e" d="M348,61 H384" marker-end="url(#tr-a)"/>
<path class="sd-e" d="M536,61 H572" marker-end="url(#tr-a)"/>
<text x="273" y="118" class="sd-s">consistent results</text>
<text x="461" y="118" class="sd-s">repeatable and faster</text>
<text x="642" y="118" class="sd-s">teams run their own</text>
</svg><figcaption>Each transition architecture delivers something by itself, so each is a place where the enterprise could choose to stop.</figcaption></figure>

The sequence above is a generic one for a platform of this kind. Each state is useful by itself. A tested pattern helps even if automation never arrives. Automation helps even if self-service is postponed. That gives sponsors a real choice at every stage, and an architecture that offers choices keeps its funding longer than one that asks for faith.

It also protects the last step, which is retiring what the new design replaced. In many roadmaps that’s the first item to slip, and until it’s finished the enterprise is paying for both.

<details class="fm-q"><summary>How do I decide the order of work packages?</summary><div><p>I look for the package that removes the most uncertainty for the least commitment and place it early, even when another one has a larger headline benefit. For a migration platform that means benchmarking a representative workload before promising anyone a date. On ours, IOPS benchmarking and workload profiling improved migration efficiency by 30%.</p></div></details>

## Governance and change: designing for the years after

Phase G asks whether delivery conforms to the architecture. My preference is to make conformance part of the route instead of an inspection at the end. On the platform, an orchestrated workflow covered pre-migration analysis, verification of the source and target databases, and the provisioning of privileged access before a migration could start. The controls people are tempted to skip under pressure were simply on the path.

Phase H is the least discussed phase, and I think the most strategic. TOGAF [classifies change by its driver](https://pubs.opengroup.org/togaf-standard/adm/chap12.html), and the class tells you how large the response should be.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 226" role="img" aria-label="A change request is classed as simplification, incremental or re-architecting. The first two can usually be handled as updates. Re-architecting starts a new ADM cycle." xmlns="http://www.w3.org/2000/svg"><defs><marker id="ch-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-edge"><rect x="10" y="85" width="150" height="54" rx="12"/><text x="85" y="117" class="sd-t">Change request</text></g>
<g class="sd-n sd-client"><rect x="250" y="10" width="210" height="54" rx="12"/><text x="355" y="33" class="sd-t">Simplification</text><text x="355" y="50" class="sd-s">reduce investment</text></g>
<g class="sd-n sd-store"><rect x="250" y="85" width="210" height="54" rx="12"/><text x="355" y="108" class="sd-t">Incremental</text><text x="355" y="125" class="sd-s">more value from what exists</text></g>
<g class="sd-n sd-guard"><rect x="250" y="160" width="210" height="54" rx="12"/><text x="355" y="183" class="sd-t">Re-architecting</text><text x="355" y="200" class="sd-s">invest to create new value</text></g>
<g class="sd-n sd-ext"><rect x="530" y="47" width="180" height="54" rx="12"/><text x="620" y="70" class="sd-t">Update</text><text x="620" y="87" class="sd-s">within this cycle</text></g>
<g class="sd-n sd-ext"><rect x="530" y="160" width="180" height="54" rx="12"/><text x="620" y="183" class="sd-t">New ADM cycle</text><text x="620" y="200" class="sd-s">new Request for Work</text></g>
<path class="sd-e" d="M160,112 H205 V37 H248" marker-end="url(#ch-a)"/>
<path class="sd-e" d="M160,112 H248" marker-end="url(#ch-a)"/>
<path class="sd-e" d="M205,112 V187 H248" marker-end="url(#ch-a)"/>
<path class="sd-e" d="M460,37 H495 V66 H528" marker-end="url(#ch-a)"/>
<path class="sd-e" d="M460,112 H495 V84 H528" marker-end="url(#ch-a)"/>
<path class="sd-e" d="M460,187 H528" marker-end="url(#ch-a)"/>
</svg><figcaption>The driver of a change indicates how large the architectural response should be.</figcaption></figure>

Generative AI is a good test of this. AWS has added it to schema conversion, and I’ve seen it convert [a large share of objects, stored procedures included](/stories/generative-ai-schema-conversion/). Is that a new cycle? If it only makes an existing step faster, it’s an incremental change: update the design, adjust the validation, carry on. If it means that whole classes of system once judged too costly to move are now in scope, then the vision has shifted, and it’s time to go back to Phase A. The technology is the same in both cases. The architectural response isn’t.

## What I take from the ADM into any engagement

1. **State the vision as a capability** that would outlive the current product choice.
2. **Find the phase that holds the real uncertainty** and spend the effort there.
3. **Account for every gap by name**, especially the ones that a diagram can’t show.
4. **Fund states and not phases**, so that each stop is worth having.
5. **Classify the change before responding to it.**

None of these needs the vocabulary. All of them get easier when a team shares it.

*TOGAF is a registered trademark of The Open Group. The diagrams are my own, and this article isn’t affiliated with The Open Group. Views are my own.*
