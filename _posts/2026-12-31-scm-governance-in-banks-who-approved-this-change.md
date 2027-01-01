---
title: "SCM Governance in Banks: Who Approved This Change, and Can You Prove It?"
subtitle: "Separation of duties, repository rules, emergency changes and evidence, followed through six changes."
date: 2026-12-31
series: terraform-and-source-control
topic: Builder's Toolkit
tags: ["Source control", "Governance", "Git", "Architecture", "Platform engineering"]
description: "How source control governance works in a bank: separating author and approver, turning policy into repository rules, handling emergency changes, and linking an approval to what is running."
full_text: true
hook: >-
  An auditor points at one line of code in a payments system and asks four questions. Who wrote it? Who approved it? What was tested? And is that what’s running now? The team opens the change record. It says “approved”, with a name and a date. Everyone relaxes. Then the auditor asks the fourth question again.
questions:
  - q: "What does a regulator expect from source control?"
    a: "Mostly independence and evidence. The person who approves a change shouldn’t be the one who wrote it, and there should be a record that shows it. Few rules name a tool or a branching strategy."
  - q: "Can a change be approved and still be the wrong change?"
    a: "Yes. If the author adds one more line after the approval, the status can stay “approved” while the reviewer has never seen what was merged."
  - q: "How do you govern an emergency change without slowing it down?"
    a: "Shorten the route on the night, and bring the skipped part back the next day. The bypass needs a name, a reason and an expiry."
burning: "How do you prove that the change somebody approved is the one that’s running?"
plot: >-
  The auditor is invented, but the four questions are the right ones. We’ll take them in turn, from what the rules ask for to the settings that enforce them. Along the way, six small changes go through a test repository. All six are marked as approved. The interesting part is how many of them can prove it.
climax: >-
  **You make the approval, the build and the release all name the same commit, and you let the pipeline write it down as it happens.** Then the answer is a lookup. Take the version that’s running, find its build, find its commit, find who approved that commit. If any link has to be rebuilt from emails and memory, the control wasn’t there on the day. That’s the test I’d leave with any bank: if the proof has to be gathered afterwards, you don’t have a control. You have a story.
---

## The four questions are one chain

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 176" role="img" aria-label="The chain of proof. A change is written, approved, built, released and running. The same commit identifier passes through every step." xmlns="http://www.w3.org/2000/svg"><defs><marker id="cp-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="8" y="20" width="116" height="50" rx="12"/><text x="66" y="41" class="sd-t">Written</text><text x="66" y="58" class="sd-s">by a known author</text></g>
<g class="sd-n sd-guard"><rect x="155" y="20" width="116" height="50" rx="12"/><text x="213" y="41" class="sd-t">Approved</text><text x="213" y="58" class="sd-s">by someone else</text></g>
<g class="sd-n sd-store"><rect x="302" y="20" width="116" height="50" rx="12"/><text x="360" y="41" class="sd-t">Built</text><text x="360" y="58" class="sd-s">by the pipeline</text></g>
<g class="sd-n sd-store"><rect x="449" y="20" width="116" height="50" rx="12"/><text x="507" y="41" class="sd-t">Released</text><text x="507" y="58" class="sd-s">through the gate</text></g>
<g class="sd-n sd-edge"><rect x="596" y="20" width="116" height="50" rx="12"/><text x="654" y="41" class="sd-t">Running</text><text x="654" y="58" class="sd-s">in production</text></g>
<path class="sd-e" d="M124,45 H153" marker-end="url(#cp-a)"/>
<path class="sd-e" d="M271,45 H300" marker-end="url(#cp-a)"/>
<path class="sd-e" d="M418,45 H447" marker-end="url(#cp-a)"/>
<path class="sd-e" d="M565,45 H594" marker-end="url(#cp-a)"/>
<rect x="8" y="108" width="704" height="26" rx="13" fill="#cfe0f2" stroke="#4A78B0"/>
<text x="360" y="126" class="sd-s">the same commit identifier, start to finish</text>
<path class="sd-e sd-dash" d="M66,72 V106"/>
<path class="sd-e sd-dash" d="M213,72 V106"/>
<path class="sd-e sd-dash" d="M360,72 V106"/>
<path class="sd-e sd-dash" d="M507,72 V106"/>
<path class="sd-e sd-dash" d="M654,72 V106"/>
<text x="360" y="162" class="sd-s">four questions: who wrote it, who approved it, what was tested, is it what’s running?</text>
</svg><figcaption>One identifier, carried from the approval to the running system. Every arrow is a place where it can be lost.</figcaption></figure>

Source control governance can sound like a long list of policies. I find it easier to see as one chain. A change is written, approved, built, released and then it runs. Each of the auditor’s questions asks about one link, and the last one asks whether the links are joined.

Most teams are strong on the individual links. They have reviews, pipelines and release records. The weak points are the arrows, where one system hands over to another and the identity of the change gets lost.

## What the rules ask for

The rules differ by country and by business, so your own risk and legal teams have the last word. But a few well-known ones point the same way:

- **In the EU**, the technical standards under the Digital Operational Resilience Act ask for [independence between the people who approve a change and those who request and implement it](https://www.springlex.eu/en/packages/dora/rts-rmf-regulation/article-17/). They also want emergency changes to be documented, re-evaluated and approved after the event.
- **In India**, the Reserve Bank’s [2026 directions for commercial banks](https://www.rbi.org.in/Scripts/BS_ViewMasterDirections.aspx?id=13643) ask for changes to be reviewed, with the necessary approvals, and for a way to recover from the ones that fail.
- **For card payments**, PCI DSS says that manual code reviews must be done by [someone other than the author, and approved by management before release](https://withpci.pages.dev/requirements/6/6.2/6.2.3.1).

None of these passages tells you which Git platform to buy or how to branch. They ask for independence, a record and a way back. How you provide them is a design decision, and that’s where an architect earns their place.

<details class="fm-q"><summary>Does separation of duties mean developers can’t release their own code?</summary><div><p>It means that no single person can take a change all the way alone. DORA’s research, which shares a name with the EU act but has nothing to do with it, <a href="https://dora.dev/capabilities/streamlining-change-approval/">recommends meeting this with peer review</a>, recorded in the development platform. Agree that reading with your risk team first, because some rules, such as the card payment one, also want a manager’s approval.</p></div></details>

## Turn each rule into a setting

A policy document asks people to behave. A repository setting doesn’t need to ask. Wherever I can, I’d move a rule from the first kind to the second:

- **“Changes must be reviewed.”** Protect the main branch, so that nothing gets in without a pull request and an approval.
- **“The right people must review.”** Name code owners for the sensitive folders, and require their approval.
- **“Review what is actually merged.”** Dismiss old approvals when new commits arrive, or [require someone else to approve the latest push](https://docs.github.com/en/enterprise-server@3.21/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).
- **“Changes must be tested.”** Make the checks required, so that a failing one blocks the merge.
- **“History can’t be rewritten.”** Block force pushes.
- **“We know who wrote it.”** Tie every account to the company sign-in, and require signed commits where the risk justifies the effort.

One default deserves special attention. On GitHub, classic branch protection [doesn’t apply to administrators unless you say so](https://docs.github.com/en/enterprise-server@3.21/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). A bank can have a perfect set of rules and a small group of people who never meet them.

<details class="fm-q"><summary>What does a signed commit prove?</summary><div><p>That the commit was made with a particular key, and hasn’t changed since. It doesn’t prove that the code is good, or that anyone else looked at it. Signing answers the auditor’s first question and leaves the other three open.</p></div></details>

## Six approved changes, checked twice

To see what a status can hide, take a small test. [A public script](https://github.com/AbhishekJunnarkar/abhishekjunnarkar.github.io/blob/master/tools/change_evidence.sh) builds a throwaway repository and sends six invented changes through it. Each one ends up marked as approved. Then the script checks them twice. First it reads the status. Then it follows the evidence, from the approval to what was installed.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 236" role="img" aria-label="Six changes checked twice. All six have the status approved. Only two, the normal change and the emergency reviewed afterwards, have evidence that holds." xmlns="http://www.w3.org/2000/svg"><defs><marker id="ev-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<text x="20" y="26" class="sd-t" style="text-anchor:start">Change</text>
<text x="290" y="26" class="sd-t">Status</text>
<text x="390" y="26" class="sd-t" style="text-anchor:start">Evidence</text>
<path class="sd-e" d="M14,38 H706"/>
<text x="20" y="64" class="sd-el">Normal change</text>
<rect x="246" y="49" width="88" height="21" rx="8" fill="#a9d9c1" stroke="#3fa576"/>
<text x="290" y="64" class="sd-s">approved</text>
<rect x="386" y="49" width="318" height="21" rx="8" fill="#a9d9c1" stroke="#3fa576"/>
<text x="545" y="64" class="sd-s">holds</text>
<text x="20" y="95" class="sd-el">Edited after approval</text>
<rect x="246" y="80" width="88" height="21" rx="8" fill="#a9d9c1" stroke="#3fa576"/>
<text x="290" y="95" class="sd-s">approved</text>
<rect x="386" y="80" width="318" height="21" rx="8" fill="#f3b9b4" stroke="#e0675f"/>
<text x="545" y="95" class="sd-s">approved commit isn’t the merged one</text>
<text x="20" y="126" class="sd-el">Approved by its author</text>
<rect x="246" y="111" width="88" height="21" rx="8" fill="#a9d9c1" stroke="#3fa576"/>
<text x="290" y="126" class="sd-s">approved</text>
<rect x="386" y="111" width="318" height="21" rx="8" fill="#f3b9b4" stroke="#e0675f"/>
<text x="545" y="126" class="sd-s">author and approver are the same</text>
<text x="20" y="157" class="sd-el">Built on a laptop</text>
<rect x="246" y="142" width="88" height="21" rx="8" fill="#a9d9c1" stroke="#3fa576"/>
<text x="290" y="157" class="sd-s">approved</text>
<rect x="386" y="142" width="318" height="21" rx="8" fill="#f3b9b4" stroke="#e0675f"/>
<text x="545" y="157" class="sd-s">running code has no matching build</text>
<text x="20" y="188" class="sd-el">Emergency, reviewed after</text>
<rect x="246" y="173" width="88" height="21" rx="8" fill="#a9d9c1" stroke="#3fa576"/>
<text x="290" y="188" class="sd-s">approved</text>
<rect x="386" y="173" width="318" height="21" rx="8" fill="#a9d9c1" stroke="#3fa576"/>
<text x="545" y="188" class="sd-s">holds</text>
<text x="20" y="219" class="sd-el">Emergency, never reviewed</text>
<rect x="246" y="204" width="88" height="21" rx="8" fill="#a9d9c1" stroke="#3fa576"/>
<text x="290" y="219" class="sd-s">approved</text>
<rect x="386" y="204" width="318" height="21" rx="8" fill="#f3b9b4" stroke="#e0675f"/>
<text x="545" y="219" class="sd-s">no review after the event</text>
</svg><figcaption>Read the status and all six pass. Follow the evidence and two do.</figcaption></figure>

```text
Marked approved: 6 of 6. Evidence holds: 2 of 6.
```

The six were chosen to make a point, so the ratio says nothing about any real bank. The failures are worth a closer look, though, because each one breaks a different link.

**The edit after approval** is the one I’d look for first. Nobody has to mean any harm. A reviewer approves, the author spots a small mistake and pushes one more line, and the merge goes through.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 190" role="img" aria-label="A late edit. Version A is written and approved. The author then adds version B. The merge takes B, while the approval still refers to A." xmlns="http://www.w3.org/2000/svg"><defs><marker id="lp-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="10" y="30" width="140" height="50" rx="12"/><text x="80" y="51" class="sd-t">Version A</text><text x="80" y="68" class="sd-s">written</text></g>
<g class="sd-n sd-guard"><rect x="200" y="30" width="140" height="50" rx="12"/><text x="270" y="51" class="sd-t">Approved</text><text x="270" y="68" class="sd-s">the reviewer saw A</text></g>
<g class="sd-n sd-client"><rect x="390" y="30" width="140" height="50" rx="12"/><text x="460" y="51" class="sd-t">Version B</text><text x="460" y="68" class="sd-s">one more line</text></g>
<g class="sd-n sd-edge"><rect x="575" y="30" width="135" height="50" rx="12"/><text x="642.5" y="51" class="sd-t">Merged</text><text x="642.5" y="68" class="sd-s">B goes live</text></g>
<path class="sd-e" d="M150,55 H198" marker-end="url(#lp-a)"/>
<path class="sd-e" d="M340,55 H388" marker-end="url(#lp-a)"/>
<path class="sd-e" d="M530,55 H573" marker-end="url(#lp-a)"/>
<path class="sd-e sd-dash" d="M642,82 V140 H270 V84" marker-end="url(#lp-a)"/>
<text x="456" y="162" class="sd-s">the record still says “approved”</text>
</svg><figcaption>The approval was real. It was given to a different version.</figcaption></figure>

**The author who approves their own change** is the classic case, and the easiest to block with a setting. **The build from a laptop** is harder to see. The code was reviewed properly, but what reached production came from somewhere else. **The emergency that nobody went back to** did nothing wrong on the night. It failed the next morning.

<details class="fm-q"><summary>What if we squash commits when we merge?</summary><div><p>Then the merged commit has a new identifier, so a simple comparison with the approved one will fail. Compare the content instead, or rely on the platform’s own record of which pull request produced which commit. What matters is that you decide this on purpose, and that the link can be followed by a machine.</p></div></details>

## Emergencies: short on the night, complete the next day

Every bank needs a fast route. If there isn’t an official one, people will find an unofficial one at two in the morning.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 170" role="img" aria-label="The emergency route. An incident opens a time-limited bypass, the fix is released with a second person watching, and a full review follows. If the review doesn't happen, the change is reopened." xmlns="http://www.w3.org/2000/svg"><defs><marker id="em-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-edge"><rect x="10" y="24" width="150" height="50" rx="12"/><text x="85" y="45" class="sd-t">Incident</text><text x="85" y="62" class="sd-s">opened and numbered</text></g>
<g class="sd-n sd-client"><rect x="195" y="24" width="150" height="50" rx="12"/><text x="270" y="45" class="sd-t">Bypass opens</text><text x="270" y="62" class="sd-s">named, with an expiry</text></g>
<g class="sd-n sd-store"><rect x="380" y="24" width="150" height="50" rx="12"/><text x="455" y="45" class="sd-t">Fix released</text><text x="455" y="62" class="sd-s">two people present</text></g>
<g class="sd-n sd-guard"><rect x="565" y="24" width="145" height="50" rx="12"/><text x="637.5" y="45" class="sd-t">Full review</text><text x="637.5" y="62" class="sd-s">next working day</text></g>
<path class="sd-e" d="M160,49 H193" marker-end="url(#em-a)"/>
<path class="sd-e" d="M345,49 H378" marker-end="url(#em-a)"/>
<path class="sd-e" d="M530,49 H563" marker-end="url(#em-a)"/>
<path class="sd-e sd-dash" d="M637,76 V122 H270 V78" marker-end="url(#em-a)"/>
<text x="456" y="144" class="sd-s">not reviewed? it stays open, with a name on it</text>
</svg><figcaption>The emergency route is shorter on the night. The part that was skipped comes back the next day.</figcaption></figure>

I’d design it with four properties. **It’s named**, so the bypass belongs to a person and an incident. **It expires**, so nobody still has it on Friday. **It’s witnessed**, so a second person sees the change even if the full review waits. **And it’s finished**: the normal review happens the next working day, against the same standard as any other change.

Then watch how often it’s used. One emergency tells you about an incident. The same team using the route every week tells you that the normal route is too slow, and that’s a design problem and not a discipline problem.

## Join the approval to what’s running

The last question needs the pipeline’s help. Three habits close the gap:

1. **Build once, in the pipeline.** The version that was tested is the version that’s released. Nobody rebuilds it on the way.
2. **Stamp the build.** Record the commit, the repository and the workflow that made it. GitHub’s [artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations) do this with a signature, and other platforms have their own way. GitHub is careful to say that this shows where something came from, and not that it’s secure.
3. **Check the stamp at the door.** Production refuses anything without one. A record that nobody checks is only a souvenir.

If you’d like a shared yardstick, the open SLSA standard now has [levels for source control](https://slsa.dev/spec/v1.2/source-requirements). In short:

- **Level 1:** the code is in version control.
- **Level 2:** the history is kept, can’t be altered, and each new version comes with a record of how it was made.
- **Level 3:** the organisation’s rules are enforced by the system, continuously.
- **Level 4:** two trusted people have agreed to every change on a protected branch.

Two details in it are worth borrowing even if you never claim a level. The review must cover **the final version submitted**. And a control counts only for as long as it’s been switched on without a break. That second one is a good question to ask of any dashboard: is this rule on today, or has it been on all year?

<details class="fm-q"><summary>Who counts as the author when an AI agent writes the change?</summary><div><p>I’d treat the person who asked the agent as the author, so somebody else has to approve. Otherwise one person can write the request, accept the result and approve it, and the separation has quietly gone. The agent should also have its own identity, so the record shows who asked and what did the typing.</p></div></details>

## What I’ve learned from the other side of the table

I’ve taken an MCP server and other agentic systems through AI governance, safety and security reviews at a bank. Those reviews were about AI and not about source control, but one lesson carries straight across.

The easiest questions to answer are the ones where you can point at something. Our server’s tools are read-only. Each request carries the engineer’s own identity. There’s an audit trail of who asked for what. A reviewer can check each of those without taking my word for it. I’ve written about that idea in [Architecture Governance](/stories/architecture-governance-without-precedent/), and it’s the same here: a reviewer can check a setting, but can only hope about a promise.

It also changes how governance feels to the engineers. When the evidence is written by the pipeline, nobody spends the last week of the quarter collecting screenshots. The right way becomes the easy way, and that’s the kind of control people keep to.

## Try this with one change

1. Pick something that went live last month. Find the exact commit that’s running.
2. Find who approved that commit. Check that it’s the commit they saw, and not only the pull request.
3. List everyone who can bypass the rules on that repository. Ask when the list was last reviewed.
4. Find your last emergency change, and look for the review that followed it.

Time yourself. If all four take ten minutes, your governance is in good shape. If they take three meetings, you’ve found out where the chain is broken, and it’s much better to hear it from yourself than from the auditor.

*This is an engineer’s view and not legal or compliance advice. Views are my own.*
