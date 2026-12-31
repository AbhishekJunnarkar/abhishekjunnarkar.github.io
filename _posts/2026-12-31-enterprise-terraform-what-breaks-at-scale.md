---
title: "Enterprise Terraform: What Breaks When Thousands of Engineers Share It?"
subtitle: "Ownership, blast radius and shared modules, told through one missing letter."
date: 2026-12-31
series: terraform-and-source-control
topic: Builder's Toolkit
tags: ["Terraform", "Platform engineering", "Architecture", "Resilience"]
description: "How to run Terraform for thousands of engineers: who owns what, how to limit blast radius with state boundaries, how to release shared modules, and which edition to choose."
full_text: true
published: false
hook: >-
  Two teams at the same company make the same mistake on the same day. Someone types “parcel” where the name should be “parcels”. In the first team, Terraform proposes to destroy and rebuild some monitoring. They laugh, fix the typo and go for coffee. In the second team, it proposes to destroy and rebuild everything, including the network and the database. Same tool, same company, same missing letter.
questions:
  - q: "How can one missing letter threaten a whole system?"
    a: "Many cloud resources can’t be renamed, so a new name means destroying the old one and building another. If everything shares one state and one name, everything is in the plan."
  - q: "Is it always better to split Terraform into smaller pieces?"
    a: "No. Every split adds a connection that somebody has to look after. Split where the pace, the owner or the risk changes, and stop there."
  - q: "How do you update a module that hundreds of teams depend on?"
    a: "In rings. Its own tests come first, then a few volunteers, then most teams, and the critical systems last. Everyone pins a version, so nothing changes until they choose it."
burning: "What breaks first when thousands of engineers share Terraform?"
plot: >-
  The company is invented, but the missing letter isn’t a guess. I ran that mistake through Terraform in both designs and counted the damage. First we’ll look at what changes when one team becomes a thousand. Then we’ll find out why the second team’s day went so differently.
climax: >-
  **Ownership breaks first, long before the software does.** The queue, the state and the modules all have known fixes. What stops people is not knowing whose problem it is: the network nobody dares to change, the module whose author has left, the failed run that three teams each think belongs to another. So run Terraform as a product. Give it customers, a support route and a name beside every part. The second team didn’t lack skill. Nobody had ever been asked to decide where their boundary should be.
---

## One team, then a thousand

For one team, Terraform is a tool. They write the code, run it, and shout across the room when something looks odd. The state file, which is Terraform’s record of what it has built, lives in one place that everyone knows.

Add a thousand teams and the commands stay the same. Everything around them changes:

- **State** becomes sensitive. It [can hold secrets in readable form](https://developer.hashicorp.com/terraform/language/manage-sensitive-data), so who may read it matters as much as who may change it.
- **Copying** becomes the main way of learning. A bad example spreads faster than a good document.
- **Upgrades** become projects. One new version now means hundreds of conversations.
- **Support** becomes a job. Someone has to answer “why did my run fail?” all day.

None of these is really a Terraform problem. They’re what happens to any tool that becomes shared ground.

## Who owns what

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 262" role="img" aria-label="Three groups of owners. Application teams own their workspaces and their changes. Module authors own the approved modules and their versions. The platform team owns run capacity, access, policy checks and the audit trail." xmlns="http://www.w3.org/2000/svg"><defs><marker id="ow-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="10" y="12" width="220" height="50" rx="12"/><text x="120" y="33" class="sd-t">Application teams</text><text x="120" y="50" class="sd-s">own what they build</text></g>
<g class="sd-n sd-client"><rect x="290" y="12" width="200" height="50" rx="12"/><text x="390" y="33" class="sd-t">Workspaces</text><text x="390" y="50" class="sd-s">state, variables, runs</text></g>
<g class="sd-n sd-client"><rect x="510" y="12" width="200" height="50" rx="12"/><text x="610" y="33" class="sd-t">Changes</text><text x="610" y="50" class="sd-s">and their outcome</text></g>
<g class="sd-n sd-store"><rect x="10" y="106" width="220" height="50" rx="12"/><text x="120" y="127" class="sd-t">Module authors</text><text x="120" y="144" class="sd-s">own the building blocks</text></g>
<g class="sd-n sd-store"><rect x="290" y="106" width="200" height="50" rx="12"/><text x="390" y="127" class="sd-t">Private registry</text><text x="390" y="144" class="sd-s">approved modules</text></g>
<g class="sd-n sd-store"><rect x="510" y="106" width="200" height="50" rx="12"/><text x="610" y="127" class="sd-t">Versions</text><text x="610" y="144" class="sd-s">and upgrade notes</text></g>
<g class="sd-n sd-guard"><rect x="10" y="200" width="220" height="50" rx="12"/><text x="120" y="221" class="sd-t">Platform team</text><text x="120" y="238" class="sd-s">owns the ground beneath</text></g>
<g class="sd-n sd-guard"><rect x="290" y="200" width="200" height="50" rx="12"/><text x="390" y="221" class="sd-t">Runs and access</text><text x="390" y="238" class="sd-s">capacity, sign-in</text></g>
<g class="sd-n sd-guard"><rect x="510" y="200" width="200" height="50" rx="12"/><text x="610" y="221" class="sd-t">Policy and audit</text><text x="610" y="238" class="sd-s">rules, history</text></g>
<path class="sd-e" d="M230,37 H288" marker-end="url(#ow-a)"/>
<path class="sd-e" d="M230,131 H288" marker-end="url(#ow-a)"/>
<path class="sd-e" d="M230,225 H288" marker-end="url(#ow-a)"/>
<path class="sd-e" d="M390,106 V64" marker-end="url(#ow-a)"/>
<path class="sd-e" d="M390,200 V158" marker-end="url(#ow-a)"/>
</svg><figcaption>Three owners, one platform. Most confusion starts where two of them meet.</figcaption></figure>

I’d write this down before choosing any product. **Application teams** own their workspaces, their changes and the results. **Module authors** own the approved building blocks, with their versions and upgrade notes. **The platform team** owns what everybody stands on: run capacity, sign-in, policy checks and the audit history.

The trouble starts where two owners meet. A module change breaks an application. Who fixes it at six in the evening? If the answer takes a meeting, you’ve found your first piece of work.

<details class="fm-q"><summary>Should the platform team write all the modules?</summary><div><p>At first, probably. Over time it becomes a bottleneck, because the platform team can’t be expert in every database and queue. Let the people who know a service best write its module, and have the platform team set the standard it must meet.</p></div></details>

## The missing letter, tested

Back to the two teams. I built both designs with Terraform’s own built-in test resource, so nothing real was at risk. Each has 48 resources: network, access, database, application and monitoring. Like many real cloud resources, they have to be replaced when their name changes. [The script is public](https://github.com/AbhishekJunnarkar/abhishekjunnarkar.github.io/blob/master/tools/terraform_blast_radius.sh) if you’d like to try it.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 240" role="img" aria-label="The same mistake in two designs. With one state, all 48 resources would be replaced. With five layers, only the 12 in the monitoring layer would be." xmlns="http://www.w3.org/2000/svg"><defs><marker id="br-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<rect x="20" y="52" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="44" y="52" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="68" y="52" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="92" y="52" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="116" y="52" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="140" y="52" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="164" y="52" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="188" y="52" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="212" y="52" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="236" y="52" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="260" y="52" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="284" y="52" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="20" y="76" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="44" y="76" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="68" y="76" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="92" y="76" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="116" y="76" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="140" y="76" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="164" y="76" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="188" y="76" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="212" y="76" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="236" y="76" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="260" y="76" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="284" y="76" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="20" y="100" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="44" y="100" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="68" y="100" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="92" y="100" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="116" y="100" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="140" y="100" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="164" y="100" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="188" y="100" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="212" y="100" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="236" y="100" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="260" y="100" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="284" y="100" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="20" y="124" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="44" y="124" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="68" y="124" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="92" y="124" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="116" y="124" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="140" y="124" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="164" y="124" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="188" y="124" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="212" y="124" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="236" y="124" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="260" y="124" width="18" height="18" rx="4" fill="#e0675f"/>
<rect x="284" y="124" width="18" height="18" rx="4" fill="#e0675f"/>
<text x="161" y="30" class="sd-t">One state</text>
<text x="161" y="222" class="sd-s">48 of 48 would be replaced</text>
<text x="553" y="30" class="sd-t">Five layers</text>
<text x="553" y="222" class="sd-s">12 of 48 would be replaced</text>
<text x="434" y="62" class="sd-el" text-anchor="end">network</text>
<rect x="444" y="50" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="460" y="50" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="476" y="50" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="492" y="50" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="508" y="50" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="524" y="50" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<text x="434" y="93" class="sd-el" text-anchor="end">access</text>
<rect x="444" y="81" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="460" y="81" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="476" y="81" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="492" y="81" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="508" y="81" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="524" y="81" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="540" y="81" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="556" y="81" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="572" y="81" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="588" y="81" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<text x="434" y="124" class="sd-el" text-anchor="end">database</text>
<rect x="444" y="112" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="460" y="112" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="476" y="112" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="492" y="112" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<text x="434" y="155" class="sd-el" text-anchor="end">application</text>
<rect x="444" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="460" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="476" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="492" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="508" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="524" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="540" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="556" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="572" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="588" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="604" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="620" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="636" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="652" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="668" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<rect x="684" y="143" width="13" height="15" rx="3" fill="#cfe0f2" stroke="#4A78B0"/>
<text x="434" y="186" class="sd-el" text-anchor="end">monitoring</text>
<rect x="444" y="174" width="13" height="15" rx="3" fill="#e0675f"/>
<rect x="460" y="174" width="13" height="15" rx="3" fill="#e0675f"/>
<rect x="476" y="174" width="13" height="15" rx="3" fill="#e0675f"/>
<rect x="492" y="174" width="13" height="15" rx="3" fill="#e0675f"/>
<rect x="508" y="174" width="13" height="15" rx="3" fill="#e0675f"/>
<rect x="524" y="174" width="13" height="15" rx="3" fill="#e0675f"/>
<rect x="540" y="174" width="13" height="15" rx="3" fill="#e0675f"/>
<rect x="556" y="174" width="13" height="15" rx="3" fill="#e0675f"/>
<rect x="572" y="174" width="13" height="15" rx="3" fill="#e0675f"/>
<rect x="588" y="174" width="13" height="15" rx="3" fill="#e0675f"/>
<rect x="604" y="174" width="13" height="15" rx="3" fill="#e0675f"/>
<rect x="620" y="174" width="13" height="15" rx="3" fill="#e0675f"/>
<path class="sd-e sd-dash" d="M338,20 V225"/>
</svg><figcaption>The same missing letter, in two designs. Each square is one resource, and red ones would be replaced.</figcaption></figure>

**With one state, the plan was to destroy and rebuild all 48.** The name was set in one place and everything used it. That looked tidy until the day it was wrong.

```text
Plan: 48 to add, 0 to change, 48 to destroy.
```

**With five layers, the same mistake touched 12.** The engineer made it in the monitoring layer. The other four reported that nothing had changed.

```text
Plan: 12 to add, 0 to change, 12 to destroy.
```

The mistake was just as easy to make both times. What changed was how far it could travel, and that distance is called the **blast radius**.

I then tried the first design once more, with the database marked as protected. Terraform refused the plan:

```text
Error: Instance cannot be destroyed
```

That setting, `prevent_destroy`, is worth having on anything you can’t rebuild. But know its limit. It’s part of the resource’s own code, so [it no longer protects you if someone deletes that code](https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle). Treat it as a seat belt. The boundary is still the brakes.

<details class="fm-q"><summary>Wouldn’t somebody notice a plan that destroys 48 things?</summary><div><p>Usually, yes. But a big state often produces long plans, and people get used to scrolling. The dangerous case is a plan with 200 harmless lines and one that deletes the database. Smaller states make shorter plans, and short plans get read.</p></div></details>

## Where to cut

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 236" role="img" aria-label="Four layers stacked by how often they change. Applications change daily, databases monthly, network and access rarely. The lower the layer, the more depends on it." xmlns="http://www.w3.org/2000/svg"><defs><marker id="pc-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="150" y="10" width="420" height="50" rx="12"/><text x="360" y="31" class="sd-t">Applications</text><text x="360" y="48" class="sd-s">change every day, easy to rebuild</text></g>
<g class="sd-n sd-store"><rect x="150" y="66" width="420" height="50" rx="12"/><text x="360" y="87" class="sd-t">Data stores</text><text x="360" y="104" class="sd-s">change now and then, very hard to rebuild</text></g>
<g class="sd-n sd-guard"><rect x="150" y="122" width="420" height="50" rx="12"/><text x="360" y="143" class="sd-t">Access and permissions</text><text x="360" y="160" class="sd-s">change with people and policy</text></g>
<g class="sd-n sd-edge"><rect x="150" y="178" width="420" height="50" rx="12"/><text x="360" y="199" class="sd-t">Network</text><text x="360" y="216" class="sd-s">hardly ever changes, and everything needs it</text></g>
<path class="sd-e" d="M620,210 V24" marker-end="url(#pc-a)"/>
<text x="632" y="44" class="sd-el">faster</text>
<path class="sd-e" d="M100,24 V210" marker-end="url(#pc-a)"/>
<text x="88" y="205" class="sd-el" text-anchor="end" transform="rotate(-90 88 205)" style="text-anchor:start">more depends on it</text>
</svg><figcaption>Cut where the pace changes. The lower the layer, the more people should look before it moves.</figcaption></figure>

HashiCorp’s [advice on workspaces](https://developer.hashicorp.com/terraform/enterprise/workspaces/best-practices) is to keep the blast radius small, to group resources by how often they change, and to keep the things that store data apart from the things that don’t. I’d turn that into four questions:

1. **Does it change at a different pace?** Applications change daily. A network might change twice a year. Keep them apart, so that the daily work never touches the yearly work.
2. **Does it have a different owner?** If two teams must approve one plan, split it.
3. **Is it a different environment or region?** A test mistake should have no road to production.
4. **Could you rebuild it by tonight?** If not, give it its own state and a slower, more careful approval.

Then stop. Splitting has a price. Each layer needs values from the one below it, such as a network address, and those links have to be shared, ordered and looked after. I’ve heard people call for one workspace per resource. That replaces one large thing you understand with fifty small ones you don’t.

## The other blast radius: shared modules

State boundaries limit what one team can break. A shared module crosses all of them. If hundreds of workspaces use the same database module, one bad release reaches every one of them.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 15 720 90" role="img" aria-label="A new module version moves outwards in rings: the module's own tests, then a few volunteer teams, then most teams, then the critical systems." xmlns="http://www.w3.org/2000/svg"><defs><marker id="rg-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-store"><rect x="10" y="35" width="150" height="50" rx="12"/><text x="85" y="56" class="sd-t">Own tests</text><text x="85" y="73" class="sd-s">minutes</text></g>
<g class="sd-n sd-store"><rect x="195" y="35" width="150" height="50" rx="12"/><text x="270" y="56" class="sd-t">Volunteers</text><text x="270" y="73" class="sd-s">a few teams</text></g>
<g class="sd-n sd-client"><rect x="380" y="35" width="150" height="50" rx="12"/><text x="455" y="56" class="sd-t">Most teams</text><text x="455" y="73" class="sd-s">in groups</text></g>
<g class="sd-n sd-guard"><rect x="565" y="35" width="145" height="50" rx="12"/><text x="637.5" y="56" class="sd-t">Critical systems</text><text x="637.5" y="73" class="sd-s">last, on purpose</text></g>
<path class="sd-e" d="M160,60 H193" marker-end="url(#rg-a)"/>
<path class="sd-e" d="M345,60 H378" marker-end="url(#rg-a)"/>
<path class="sd-e" d="M530,60 H563" marker-end="url(#rg-a)"/>
</svg><figcaption>Let a new version earn its way outwards. Any ring can stop it.</figcaption></figure>

- **Pin the version.** Each team states exactly which version it uses. A new release then changes nothing until somebody chooses it.
- **Release in rings.** Start with the module’s own tests, then volunteers, then most teams in groups, and the critical systems last.
- **Say what will be replaced.** The most useful line in an upgrade note is “this will recreate your database”, or “this won’t”.
- **Retire old versions gently.** Terraform Enterprise lets you [deprecate a version, which warns the people using it, or revoke it, which also blocks new users](https://developer.hashicorp.com/terraform/enterprise/registry/manage/module-versions). Warn first.

Pinning has its own trap. If nobody ever upgrades, you end up supporting nine versions of everything. So agree how old a version may get, and make the upgrade easy enough that people don’t put it off.

<details class="fm-q"><summary>Why not upgrade every team automatically?</summary><div><p>For small, safe fixes you can, by opening the change for them and letting their own checks run. The approval should stay with the team that owns the system, because only they know what else is happening that week.</p></div></details>

## Which Terraform should you run?

HashiCorp describes [three editions](https://developer.hashicorp.com/terraform/intro/terraform-editions):

- **Community Edition** is the free command-line tool. You bring your own pipeline, state storage and access control. It’s fine for a few teams, and a growing amount of plumbing for many.
- **HCP Terraform** is the hosted service. It adds remote runs, stored state, access control and a private registry, and somebody else keeps it running.
- **Terraform Enterprise** is the version you host yourself. It suits strict security and compliance rules, including networks that are cut off from the internet. In return, the platform is yours to run and to scale.

I’d start with one question: **are you allowed to let someone else run it?** If yes, the hosted service saves you a great deal of work. If not, plan for a team that treats the platform as its main job. It won’t survive as a side task.

## What I’ve learned beside a large platform

I work on AI for Terraform Enterprise at a bank, next to a platform that handles tens of thousands of runs a day. Two things from that work shaped this story.

**We layered our own service.** The [MCP server my team built](/field-manual/mcp-server-design/) is deployed as seven layers for each region and environment: identity, certificates, network, compute, security groups, DNS and so on. That makes 21 workspaces in all, delivered through one pipeline. It’s more files than a single state would need. It also means that a routine change to the service doesn’t go near the network.

**Support is a design problem.** Engineers used to raise a ticket to learn why a run had failed. In our pilot, about 50 engineers across 5 teams could ask an AI assistant and get the answer in seconds. The platform hadn’t changed. The waiting had.

If volume is your problem, and not only size, the companion story on [Terraform at AI speed](/stories/terraform-at-ai-speed-when-agents-multiply-runs/) picks up there.

## Try this on your own estate

1. Pick your most important system. If one wrong value got through, how many resources would be in the plan?
2. Find the module with the most users. Who would answer a question about it today?
3. Look for a state that holds both a database and something that changes every day.
4. Ask three people who owns the network layer. Count the answers.

The first three can be fixed with an afternoon and a plan. The fourth is the interesting one.
