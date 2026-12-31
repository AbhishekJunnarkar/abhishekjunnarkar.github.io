---
title: "Git Branching Strategies: Why Did a Fixed Bug Come Back?"
subtitle: "GitFlow, GitHub Flow and trunk-based development, compared by the way each one goes wrong."
date: 2026-12-31
series: terraform-and-source-control
topic: Builder's Toolkit
tags: ["Git", "Source control", "CI/CD", "Platform engineering"]
description: "GitFlow vs GitHub Flow vs trunk-based development: how each Git branching strategy works, its pros and cons, how each one fails, and how to choose for your team."
full_text: true
hook: >-
  On a Friday evening, a parcel company finds that it's undercharging for very light parcels. An engineer fixes it, a colleague reviews it, and it's live before dinner. Two weeks later the next release goes out, and the light parcels are cheap again. Nobody undid the fix. Nobody touched that file. Git did exactly what it was told.
questions:
  - q: "How can a fix that was reviewed, merged and live simply disappear?"
    a: "It was merged into one long-lived branch and not the other. The next release was built from the one that never got it."
  - q: "How can two changes that both pass their tests break the code together?"
    a: "Each was tested against an older copy of the main branch, without the other one in it. Git saw no conflict, because they touched different files."
  - q: "Do fixed release dates mean you need GitFlow?"
    a: "No. You can merge every day and still release every few weeks, by cutting a release branch when you’re ready."
burning: "If all three strategies run on the same Git, what are you really choosing?"
plot: >-
  The parcel company is invented, but the failures are real: I reproduced two of them in small test repositories, and the results are below. We take each strategy in turn, look at what it’s good at, then break it. After that, choosing gets much easier.
climax: >-
  **You’re choosing how long a change is allowed to stay out of everyone else’s sight.** GitFlow allows weeks, GitHub Flow days, trunk-based development hours. The lost fix, the clash between two good changes and the painful merge all grow in that gap. So don’t start with the diagram you like. Start with the shortest gap your tests and your release process can survive today, then do the work that lets you make it shorter.
---

## GitFlow: a place for everything

Vincent Driessen published [the model we now call GitFlow](https://nvie.com/posts/a-successful-git-branching-model) in January 2010. It keeps two branches for ever. `main` (he called it `master`) holds what’s in production, and `develop` collects work for the next release. Three kinds of temporary branch move between them:

- **Feature** branches start from `develop` and return to it.
- **Release** branches start from `develop`, are tidied up, then merge into both `main` and `develop`.
- **Hotfix** branches start from `main`, then merge into both `main` and `develop`.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 300" role="img" aria-label="GitFlow: features branch from develop and return to it. A release branch leaves develop and merges into main and develop. A hotfix leaves main and merges into main and develop." xmlns="http://www.w3.org/2000/svg"><defs><marker id="gf-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-edge"><rect x="10" y="33" width="90" height="34" rx="10"/><text x="55" y="55" class="sd-t">main</text></g>
<g class="sd-n sd-store"><rect x="10" y="193" width="90" height="34" rx="10"/><text x="55" y="215" class="sd-t">develop</text></g>
<path class="sd-e" d="M110,50 H705"/>
<path class="sd-e" d="M110,210 H705"/>
<g class="sd-n sd-guard"><rect x="190" y="83" width="100" height="34" rx="10"/><text x="240" y="105" class="sd-t">hotfix</text></g>
<path class="sd-e" d="M150,50 V100 H188" marker-end="url(#gf-a)"/>
<path class="sd-e" d="M290,92 H330 V52" marker-end="url(#gf-a)"/>
<path class="sd-e sd-dash" d="M290,108 H330 V208" marker-end="url(#gf-a)"/>
<text x="338" y="152" class="sd-el">easy to forget</text>
<g class="sd-n sd-client"><rect x="160" y="247" width="110" height="34" rx="10"/><text x="215" y="269" class="sd-t">feature</text></g>
<path class="sd-e" d="M130,210 V264 H158" marker-end="url(#gf-a)"/>
<path class="sd-e" d="M270,264 H310 V212" marker-end="url(#gf-a)"/>
<g class="sd-n sd-guard"><rect x="480" y="113" width="110" height="34" rx="10"/><text x="535" y="135" class="sd-t">release</text></g>
<path class="sd-e" d="M450,210 V130 H478" marker-end="url(#gf-a)"/>
<path class="sd-e" d="M590,122 H630 V52" marker-end="url(#gf-a)"/>
<path class="sd-e" d="M590,138 H630 V208" marker-end="url(#gf-a)"/>
<text x="640" y="96" class="sd-el">ship</text>
<text x="640" y="176" class="sd-el">merge back</text>
</svg><figcaption>GitFlow. Two branches live for ever, and both the release and the hotfix have to be merged twice.</figcaption></figure>

**What it does well**

- Every branch has a clear job, so people know where work belongs.
- A release can be tested and settled while new features carry on elsewhere.
- It suits software with version numbers, where customers run different versions at once.

**What it costs**

- Finished work waits on `develop`, sometimes for weeks, before a customer sees it.
- Long feature branches drift apart, so merges get bigger and harder.
- Releases and hotfixes must each be merged twice, and a person has to remember the second one.

### The fix that vanished

That last point is our Friday bug. The engineer merged the hotfix into `main`, shipped it and went home. The second merge, into `develop`, never happened. I rebuilt that history in a test repository and asked Git what `develop` was missing:

```bash
git log --oneline --no-merges develop..main
```

```text
770f91b Fix: charge a minimum of 1 kg
```

One line, and nobody was looking for it. The next release branch was cut from `develop`, so it held the old pricing.

The next part surprised me. When I merged that release into `main`, Git combined the two histories correctly and the fix was still there. So `main` looked healthy. But many teams build and test from the release branch, because they want to ship exactly what they tested. That build had the bug. Anyone who checked `main` afterwards would have sworn the fix was in.

If you use GitFlow, run that command in your pipeline before every release and stop if it prints anything.

Driessen added his own caution in 2020. For software that’s delivered continuously, he suggests something simpler, such as GitHub Flow. He still sees a fit where software is explicitly versioned, or where several versions need support.

<details class="fm-q"><summary>Couldn’t the engineer just fix develop first, then main?</summary><div><p>They could, but <code>develop</code> is full of unreleased work. Merging it into <code>main</code> would send all of that to customers on a Friday night. That’s why hotfixes start from <code>main</code>, and why the second merge exists.</p></div></details>

## GitHub Flow: one branch and a conversation

[GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow) removes almost everything. Create a branch, make changes, open a pull request, respond to the review, merge, delete the branch. There’s no `develop` and no release branch. The working assumption is that `main` is always fit to deploy.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 170" role="img" aria-label="GitHub Flow: a branch leaves main, is reviewed in a pull request, merges back into main and is deployed." xmlns="http://www.w3.org/2000/svg"><defs><marker id="gh-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-edge"><rect x="10" y="33" width="90" height="34" rx="10"/><text x="55" y="55" class="sd-t">main</text></g>
<path class="sd-e" d="M110,50 H705"/>
<g class="sd-n sd-client"><rect x="150" y="103" width="110" height="34" rx="10"/><text x="205" y="125" class="sd-t">branch</text></g>
<path class="sd-e" d="M125,50 V120 H148" marker-end="url(#gh-a)"/>
<g class="sd-n sd-guard"><rect x="300" y="103" width="150" height="34" rx="10"/><text x="375" y="125" class="sd-t">pull request</text></g>
<path class="sd-e" d="M260,120 H298" marker-end="url(#gh-a)"/>
<path class="sd-e" d="M450,120 H490 V52" marker-end="url(#gh-a)"/>
<g class="sd-n sd-store"><rect x="560" y="103" width="110" height="34" rx="10"/><text x="615" y="125" class="sd-t">deploy</text></g>
<path class="sd-e" d="M615,50 V101" marker-end="url(#gh-a)"/>
</svg><figcaption>GitHub Flow. One long-lived branch, and main can be deployed at any moment.</figcaption></figure>

**What it does well**

- You can explain it to a new joiner in two minutes.
- The pull request holds the discussion, the checks and the approval in one place.
- A fix takes the same road as any other change, so there’s no second merge to forget.

**What it costs**

- Weak tests hurt straight away, because nothing stands between `main` and the customer.
- It has no built-in answer for supporting last year’s version.
- Nothing in it limits how long a branch lives. A three-week pull request is still “GitHub Flow”.

This website runs this way. Each story is a branch and a pull request, an automatic check runs, and a merge to the main branch publishes it. With one author and one live version, anything more would be ceremony.

### Two green ticks, one broken main

Now give it a busy team. At the parcel company, one engineer changes the fee calculation to take grams instead of kilograms. Another adds a fee for returned parcels, which calls the same calculation in kilograms. They touch different files. I built both branches and ran the tests:

- The grams branch passed on its own.
- The returns branch passed on its own.
- Both merged with no conflict, and then the returns test failed on `main`.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 210" role="img" aria-label="Two branches leave main. One changes the fee to grams, the other adds a returns fee in kilograms. Each passes its tests alone. After both merge into main, the returns test fails." xmlns="http://www.w3.org/2000/svg"><defs><marker id="tt-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-edge"><rect x="10" y="88" width="80" height="34" rx="10"/><text x="50" y="110" class="sd-t">main</text></g>
<g class="sd-n sd-client"><rect x="140" y="23" width="150" height="34" rx="10"/><text x="215" y="45" class="sd-t">fee in grams</text></g>
<g class="sd-n sd-client"><rect x="140" y="153" width="150" height="34" rx="10"/><text x="215" y="175" class="sd-t">returns fee in kg</text></g>
<path class="sd-e" d="M50,88 V40 H138" marker-end="url(#tt-a)"/>
<path class="sd-e" d="M50,122 V170 H138" marker-end="url(#tt-a)"/>
<g class="sd-n sd-store"><rect x="330" y="23" width="110" height="34" rx="10"/><text x="385" y="45" class="sd-t">tests pass</text></g>
<g class="sd-n sd-store"><rect x="330" y="153" width="110" height="34" rx="10"/><text x="385" y="175" class="sd-t">tests pass</text></g>
<path class="sd-e" d="M290,40 H328" marker-end="url(#tt-a)"/>
<path class="sd-e" d="M290,170 H328" marker-end="url(#tt-a)"/>
<g class="sd-n sd-edge"><rect x="490" y="88" width="90" height="34" rx="10"/><text x="535" y="110" class="sd-t">main</text></g>
<path class="sd-e" d="M440,40 H535 V86" marker-end="url(#tt-a)"/>
<path class="sd-e" d="M440,170 H535 V124" marker-end="url(#tt-a)"/>
<g class="sd-n sd-guard"><rect x="610" y="88" width="100" height="34" rx="10"/><text x="660" y="110" class="sd-t">test fails</text></g>
<path class="sd-e" d="M580,105 H608" marker-end="url(#tt-a)"/>
</svg><figcaption>Each branch was right about the main it started from. Together they were wrong.</figcaption></figure>

Git compares lines of text. It has no idea what a kilogram is. Each branch was tested against a `main` that no longer existed by the time it merged.

The remedy is to test each change against the latest `main`, together with the changes ahead of it in the line. GitHub calls this a [merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue), and other platforms have their own versions. The busier the repository, the sooner you need one.

<details class="fm-q"><summary>Isn’t trunk-based development just GitHub Flow with shorter branches?</summary><div><p>Nearly, for a small team. The difference shows when work is unfinished. GitHub Flow lets it wait on a branch. Trunk-based development merges it anyway and hides it behind a switch.</p></div></details>

## Trunk-based development: merge before it’s finished

[Trunk-based development](https://trunkbaseddevelopment.com/) also has one main branch, called the trunk. The difference is the pace. Everyone merges small pieces into it at least once a day, straight to the trunk in a very small team, or through a branch that lives for hours in a larger one.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 190" role="img" aria-label="Trunk-based development: many tiny branches merge into the trunk within a day. A release branch is cut from the trunk, and fixes are copied from the trunk to the release branch." xmlns="http://www.w3.org/2000/svg"><defs><marker id="tb-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-edge"><rect x="10" y="33" width="90" height="34" rx="10"/><text x="55" y="55" class="sd-t">trunk</text></g>
<path class="sd-e" d="M110,50 H705"/>
<path class="sd-e" d="M120,50 C128,105 172,105 180,52" marker-end="url(#tb-a)"/>
<path class="sd-e" d="M200,50 C208,105 252,105 260,52" marker-end="url(#tb-a)"/>
<path class="sd-e" d="M280,50 C288,105 332,105 340,52" marker-end="url(#tb-a)"/>
<path class="sd-e" d="M360,50 C368,105 412,105 420,52" marker-end="url(#tb-a)"/>
<text x="190" y="112" class="sd-el">hours, not weeks</text>
<g class="sd-n sd-guard"><rect x="500" y="133" width="130" height="34" rx="10"/><text x="565" y="155" class="sd-t">release 1.1</text></g>
<path class="sd-e" d="M470,50 V150 H498" marker-end="url(#tb-a)"/>
<path class="sd-e sd-dash" d="M590,50 V131" marker-end="url(#tb-a)"/>
<text x="598" y="96" class="sd-el">copy the fix</text>
</svg><figcaption>Trunk-based. Many tiny merges, and fixes travel from the trunk to the release, never the other way.</figcaption></figure>

A feature that takes three weeks still takes three weeks. It just arrives in the trunk as fifteen small changes, hidden behind a **feature flag**, which is a switch that keeps unfinished work turned off for customers.

**What it does well**

- Clashes surface within hours, while both people still remember what they did.
- Reviews are small enough to be read properly.
- Releasing and switching on a feature become separate decisions.

**What it costs**

- You need fast tests that people trust. Without them, everyone shares a broken trunk.
- Flags are a debt. Each one adds another path to test, and old ones have to be removed.
- Slow reviews break it. If approval takes two days, nobody can merge daily.

[DORA’s research](https://dora.dev/capabilities/trunk-based-development/) links better delivery performance with three habits: three or fewer active branches, merging to the trunk at least once a day, and no code freezes. It also names heavy, multi-step code review as a common obstacle.

### When you can’t release every merge

You don’t have to deploy all day to work this way. In 2018 Microsoft described [how its Azure DevOps team did it](https://devblogs.microsoft.com/devops/release-flow-how-we-do-branching-on-the-vsts-team/), then hundreds of developers merging over 200 pull requests a day. They cut a release branch from the main branch every three-week sprint. A production fix went into the main branch first and was then copied to the release.

Look at the direction. In GitFlow the fix starts in production and somebody must remember to bring it home. Here it starts at home. If somebody forgets the second step, the customer still has the bug today and someone will notice. It can’t quietly return next month.

<details class="fm-q"><summary>What if a developer’s work isn’t finished by the end of the day?</summary><div><p>Merge the part that works and changes nothing for customers, with the feature still switched off. If no part of it can be merged safely, the piece was too big. Cut the next one smaller.</p></div></details>

## Side by side

<div style="overflow-x:auto" markdown="1">

| | GitFlow | GitHub Flow | Trunk-based |
|---|---|---|---|
| Long-lived branches | Two | One | One |
| A branch usually lives | Days to weeks | Hours to days | Hours |
| Unfinished work hides in | A branch | A branch | A feature flag |
| It relies on | People remembering merges | Tests on every pull request | Fast tests, flags, quick reviews |
| It typically fails by | Losing a fix | Two good changes clashing | Breaking the trunk for everyone |
| Best fit | Several supported versions | Small teams, one live version | Many engineers, frequent change |

</div>

## How I’d choose

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 262" role="img" aria-label="Decision path. If several versions are live at once, choose GitFlow. If not, and many engineers change the same code daily, choose trunk-based. If not, and it is one live service with a small team, choose GitHub Flow." xmlns="http://www.w3.org/2000/svg"><defs><marker id="dt-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-edge"><rect x="10" y="12" width="300" height="48" rx="12"/><text x="160" y="32" class="sd-t">Several versions live at once?</text><text x="160" y="49" class="sd-s">installed software, devices</text></g>
<g class="sd-n sd-guard"><rect x="440" y="12" width="270" height="48" rx="12"/><text x="575" y="32" class="sd-t">GitFlow</text><text x="575" y="49" class="sd-s">automate the merge check</text></g>
<path class="sd-e" d="M310,36 H438" marker-end="url(#dt-a)"/>
<text x="362" y="28" class="sd-el">yes</text>
<path class="sd-e" d="M160,60 V102" marker-end="url(#dt-a)"/>
<text x="170" y="87" class="sd-el">no</text>
<g class="sd-n sd-edge"><rect x="10" y="104" width="300" height="48" rx="12"/><text x="160" y="124" class="sd-t">Many engineers, same code, daily?</text><text x="160" y="141" class="sd-s">and tests you trust</text></g>
<g class="sd-n sd-store"><rect x="440" y="104" width="270" height="48" rx="12"/><text x="575" y="124" class="sd-t">Trunk-based</text><text x="575" y="141" class="sd-s">fast tests, then flags</text></g>
<path class="sd-e" d="M310,128 H438" marker-end="url(#dt-a)"/>
<text x="362" y="120" class="sd-el">yes</text>
<path class="sd-e" d="M160,152 V194" marker-end="url(#dt-a)"/>
<text x="170" y="179" class="sd-el">no</text>
<g class="sd-n sd-edge"><rect x="10" y="196" width="300" height="48" rx="12"/><text x="160" y="216" class="sd-t">One live service, small team?</text><text x="160" y="233" class="sd-s">the usual starting point</text></g>
<g class="sd-n sd-client"><rect x="440" y="196" width="270" height="48" rx="12"/><text x="575" y="216" class="sd-t">GitHub Flow</text><text x="575" y="233" class="sd-s">branches of two days at most</text></g>
<path class="sd-e" d="M310,220 H438" marker-end="url(#dt-a)"/>
<text x="362" y="212" class="sd-el">yes</text>
</svg><figcaption>Ask the questions from the top and stop at the first yes.</figcaption></figure>

**Do customers run several versions at once?** Think of installed software, mobile SDKs or devices. Then you need long-lived release branches, and GitFlow is a fair choice. Automate the check for missing merges.

**Is it one live service with a small team?** Start with GitHub Flow. Agree that branches live for two days at most, and you have most of the benefit with very little ceremony.

**Do many engineers change the same code every day?** Move towards trunk-based development, in this order: faster tests, then smaller changes, then flags, then a merge queue. Teams that begin by deleting `develop` find out about their tests the hard way.

**Are you in a regulated company with fixed release dates?** People often assume this means GitFlow. It doesn’t have to. Auditors want to see that someone other than the author approved the change, that it was tested, and that what you approved is what you shipped. A short branch with a required review, plus a release branch cut from the trunk, can show all three. More branches don’t create more evidence.

And you don’t need one answer for the whole company. I’d standardise the rules, such as protected main branches, required review and a limit on branch age, and let teams choose their flow inside them.

## What AI changes here

Coding assistants make it cheap to produce a lot of change. Google’s [2025 DORA report](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report) found that AI adoption goes with higher delivery throughput and also with lower stability. It points to strong automated testing, mature version control and fast feedback as the controls that keep extra volume from turning into instability.

My reading is that a weak branching habit gets expensive faster. If an assistant can open ten pull requests before lunch, the slow part is people reading them. Keep each one small, and limit how many are open at once.

## Check your own repository this week

1. List what production has that your next release doesn’t. With GitFlow, that’s the command above.
2. Find your oldest open branch. How many days old is it?
3. Pick last month’s most painful merge. How long had the two sides been apart?
4. Ask whether each pull request is tested against today’s main branch or last Tuesday’s.

Those four answers will tell you more than any diagram, including the ones above.
