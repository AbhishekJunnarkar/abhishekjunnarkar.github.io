---
title: "TOGAF Building Blocks: When Does a Component Become an Enterprise Asset?"
subtitle: "ABBs, SBBs, the Architecture Repository and the Enterprise Continuum, from a platform architect’s viewpoint."
date: 2026-12-31
series: enterprise-architecture
tags: ["TOGAF", "Enterprise architecture", "Architecture", "Reuse", "Migration"]
description: "ABB vs SBB from an enterprise architect's viewpoint: how separating need from solution protects an architecture, with examples from AI-assisted code conversion, golden paths and an MCP server."
full_text: true
hook: >-
  For years, moving a database to a different engine meant rewriting its stored procedures by hand. Then rule-based tools took on part of the work. Now generative AI can convert a large share of it before an engineer opens the first file. The solution has changed twice. The need hasn’t changed at all: the converted code must behave exactly as the original did. An architecture that named the tool would be out of date by now. One that named the need would still be right.
questions:
  - q: "What separates an ABB from an SBB?"
    a: "An Architecture Building Block (ABB) specifies what is required, independent of any supplier. A Solution Building Block (SBB) is the specific product or component that realises it."
  - q: "How much belongs in an ABB?"
    a: "Enough for two competent teams to build different solutions that could replace each other: the function, the interfaces, the qualities and the evidence of conformance."
  - q: "How does the Enterprise Continuum help with investment decisions?"
    a: "It shows how generic or specific a capability is. The more generic it is, the stronger the case for adopting one. Engineering effort is best kept for what is specific to the enterprise."
burning: "Why are some shared components adopted across an enterprise, while others of equal quality are rebuilt by every team?"
plot: >-
  I’ll start with that conversion example, because it shows the value of the distinction better than any definition. Then I’ll look at how I specify a building block, where it should live, and how I decide whether to buy, adopt or build. Two platforms I’ve worked on supply the evidence.
climax: >-
  **Because adoption follows accountability and not quality.** A team that depends on a shared component takes on a risk, and it wants to know who carries that risk with it: who supports the component, who decides its roadmap, who’ll be there after the next release. A good component without those answers is a dependency on goodwill. So that’s my answer to the title. A component becomes an enterprise asset on the day someone accepts responsibility for the teams that rely on it. The specification makes reuse possible. Ownership is what makes it reasonable.
---

## Two levels, for two rates of change

TOGAF distinguishes two kinds of building block:

- An **Architecture Building Block (ABB)** specifies a required capability at [a logical, supplier-independent level](https://pubs.opengroup.org/togaf-standard/introduction/chap04.html).
- A **Solution Building Block (SBB)** is a physical or implementation-specific component that realises all or part of one or more ABBs.

I find it most useful to think of them as having different rates of change. Requirements that come from the business and from regulation move slowly. Products, suppliers and techniques move quickly. Writing them down separately means that a fast change doesn’t disturb a slow one.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 254" role="img" aria-label="One Architecture Building Block, code conversion with proven equivalence, realised by three Solution Building Blocks over time: manual rewriting, rule-based tools and AI-assisted conversion." xmlns="http://www.w3.org/2000/svg"><defs><marker id="ab-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-guard"><rect x="235" y="12" width="250" height="58" rx="12"/><text x="360" y="37" class="sd-t">ABB: code conversion</text><text x="360" y="54" class="sd-s">with proven equivalence</text></g>
<g class="sd-n sd-ext"><rect x="10" y="140" width="210" height="58" rx="12"/><text x="115" y="165" class="sd-t">SBB: manual rewrite</text><text x="115" y="182" class="sd-s">engineers and test cases</text></g>
<g class="sd-n sd-client"><rect x="255" y="140" width="210" height="58" rx="12"/><text x="360" y="165" class="sd-t">SBB: rule-based tools</text><text x="360" y="182" class="sd-s">known patterns</text></g>
<g class="sd-n sd-store"><rect x="500" y="140" width="210" height="58" rx="12"/><text x="605" y="165" class="sd-t">SBB: AI-assisted</text><text x="605" y="182" class="sd-s">broad cover, reviewed</text></g>
<path class="sd-e" d="M115,140 V105 H320 V72" marker-end="url(#ab-a)"/>
<path class="sd-e" d="M360,140 V72" marker-end="url(#ab-a)"/>
<path class="sd-e" d="M605,140 V105 H400 V72" marker-end="url(#ab-a)"/>
<text x="560" y="46" class="sd-s">changes slowly</text>
<path class="sd-e" d="M20,222 H700" marker-end="url(#ab-a)"/>
<text x="360" y="242" class="sd-s">solutions change over time</text>
</svg><figcaption>One requirement, three generations of solution. The evidence demanded of each is the same.</figcaption></figure>

In the conversion example, the ABB is *database code conversion with proven equivalence*. Manual rewriting, rule-based conversion and AI-assisted conversion are three SBBs that have realised it at different times.

The detail in the wording matters. If the ABB said only “code conversion”, then the AI-assisted option would look complete as soon as it produced code. Because it says “with proven equivalence”, the evidence is part of the requirement. The conversion method can change freely. The obligation to show that the result behaves like the original can’t.

AWS DMS Schema Conversion shows why that matters. Its generative AI option covers Oracle to Aurora PostgreSQL, among other paths, and it’s [off by default](https://docs.aws.amazon.com/dms/latest/userguide/schema-conversion-settings.html). AWS describes it as [probabilistic](https://docs.aws.amazon.com/dms/latest/userguide/schema-conversion-convert.databaseobjects.html): the same statement can be converted differently at different times, and every output must be reviewed. Triggers and dynamic SQL are among the items it doesn’t cover. So choosing this SBB is an architecture decision. It brings a review step, and a second route for whatever it leaves behind.

That’s how I’d bring generative AI into an established architecture generally: as a new SBB, held to an ABB that existed before it. It gives the technology a fair chance and an unchanged bar. My own experience with [AI-assisted schema conversion](/stories/generative-ai-schema-conversion/) was that it converts a great deal, and that the remaining part still needs an engineer’s judgement.

<details class="fm-q"><summary>At which ADM phases do ABBs and SBBs appear?</summary><div><p>ABBs are developed mainly through <a href="https://pubs.opengroup.org/pocket-guides/togaf-pocket-guide/main/chap07.html">Phases A to D</a>, and SBBs first appear in Phase E, where delivery options are assessed. I treat a product name in Phase B as a prompt to ask which requirement it stands for. There’s often a sound one behind it, and it’s worth writing down. The <a href="/stories/togaf-adm-in-practice-how-architecture-survives-delivery/">article on the ADM</a> covers the phases.</p></div></details>

## Specifying an ABB that can be tested

The standard asks an ABB to cover [function, interfaces, interoperability, dependencies and its mapping to business policy](https://pubs.opengroup.org/architecture/togaf90-doc/epf/TOGAF9/guidances/supportingmaterials/37%20Building%20Blocks_644301EF.html). In practice I look for five things. Here they are for the conversion capability:

1. **Function.** Convert procedures, functions and triggers from a source engine to a target engine.
2. **Interfaces.** Accept the source definitions. Return the converted code, plus a list of whatever couldn’t be converted.
3. **Qualities.** Every object is traceable from source to target. Source code stays inside the approved boundary.
4. **Dependencies.** Representative test data, and access to both engines.
5. **Evidence.** The same inputs give the same results on both sides, and exceptions are signed off by the application’s owner.

The third point does a lot of work. “Source code stays inside the approved boundary” says nothing about AI, yet it raises the right question about any AI service. The AWS option, for example, uses cross-region inference, so where the processing happens has to be settled before the feature is switched on. A well-specified ABB governs technologies that didn’t exist when it was written.

Two SBBs that both satisfy the block should be interchangeable from the consumer’s side. If they aren’t, part of the requirement is still unwritten.

<details class="fm-q"><summary>How granular should a building block be?</summary><div><p>I look for a boundary that a domain expert would recognise as one thing, and that one team could own. If a block needs three teams to change it, it’s too large. If no consumer would ever ask for it by itself, it’s too small to govern and belongs inside another one.</p></div></details>

## The repository as a working tool

The Architecture Repository holds the outputs of all this. The parts I draw on most are the **architecture landscape**, showing current and target states, the **standards library**, the **reference library** of reusable patterns, and the **governance repository** of decisions and dispensations.

Its value depends on when people meet it. A repository consulted after design is an archive. One that’s present when a team starts work shapes the outcome. This is why I like building blocks delivered as something a team can use straight away, such as a template, a module or a service, with the specification attached. The path of least effort and the approved path become the same.

## The Enterprise Continuum as an investment lens

The [Enterprise Continuum](https://pubs.opengroup.org/pocket-guides/togaf-pocket-guide/main/chap05.html) classifies assets from the generic to the organisation-specific. I use it less as a filing scheme and more as a guide to where money and talent should go.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 162" role="img" aria-label="The Enterprise Continuum from generic to specific: foundation, common systems, industry and organisation-specific. The generic end favours adopting or buying, the specific end building." xmlns="http://www.w3.org/2000/svg"><defs><marker id="ct-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="10" y="20" width="160" height="58" rx="12"/><text x="90" y="45" class="sd-t">Foundation</text><text x="90" y="62" class="sd-s">needed by everyone</text></g>
<text x="90" y="102" class="sd-s">sign-in, messaging</text>
<path class="sd-e" d="M170,49 H188" marker-end="url(#ct-a)"/>
<g class="sd-n sd-client"><rect x="190" y="20" width="160" height="58" rx="12"/><text x="270" y="45" class="sd-t">Common systems</text><text x="270" y="62" class="sd-s">shared across sectors</text></g>
<text x="270" y="102" class="sd-s">workflow, data movement</text>
<path class="sd-e" d="M350,49 H368" marker-end="url(#ct-a)"/>
<g class="sd-n sd-store"><rect x="370" y="20" width="160" height="58" rx="12"/><text x="450" y="45" class="sd-t">Industry</text><text x="450" y="62" class="sd-s">shared by the sector</text></g>
<text x="450" y="102" class="sd-s">payment standards</text>
<path class="sd-e" d="M530,49 H548" marker-end="url(#ct-a)"/>
<g class="sd-n sd-guard"><rect x="550" y="20" width="160" height="58" rx="12"/><text x="630" y="45" class="sd-t">Organisation</text><text x="630" y="62" class="sd-s">specific to us</text></g>
<text x="630" y="102" class="sd-s">own operating model</text>
<path class="sd-e" d="M20,130 H700" marker-end="url(#ct-a)"/>
<text x="110" y="150" class="sd-s">adopt or buy</text>
<text x="620" y="150" class="sd-s">build with care</text>
</svg><figcaption>The continuum read as an investment guide. Examples are illustrative.</figcaption></figure>

Toward the generic end, I look for a standard to adopt or a product to buy. Toward the specific end, building becomes easier to justify, because that’s where the enterprise differs from its peers. The question I bring to a review is simple: *how far to the right does this really sit?* Teams tend to place their own needs further right than the evidence supports.

<details class="fm-q"><summary>When do I advise against reuse?</summary><div><p>When the similarity is on the surface. Two teams may need “a workflow” and share almost nothing in volume, risk or pace of change. Sharing a component joins their release plans together. I prefer to see a third genuine case before making something common, and until then I share the pattern and not the component.</p></div></details>

## Two examples from my own work

**Golden paths on a migration platform.** The ABB was, in effect, a compliant and repeatable migration environment. The SBBs were reusable Terraform templates and an orchestrated workflow. Application teams asked for the capability, received it through [the platform](/field-manual/cdc-database-migration/), and provisioning time fell by \*\*\*%. The platform team owned the route and the support that came with it.

**One service for many assistants.** Engineers use several AI coding tools. A plugin for each would have meant several SBBs with no common ABB behind them. The [MCP server](/field-manual/mcp-server-design/) took the opposite approach: one governed interface, based on an open standard, that any compatible assistant can use. Identity, redaction, limits and audit are implemented once. If a team adopts a different assistant tomorrow, the interface doesn’t move.

In both cases the reusable asset was larger than the code. It included the controls, the documentation and a team that answered questions.

## What I check before calling something reusable

- The need is written down without a product name in it.
- A second solution could meet the same specification.
- Conformance can be shown with evidence.
- The asset is in the place where teams begin their work.
- Its position on the continuum has been discussed and not assumed.

*TOGAF is a registered trademark of The Open Group. The diagrams are my own, and this article isn’t affiliated with The Open Group. Views are my own.*
