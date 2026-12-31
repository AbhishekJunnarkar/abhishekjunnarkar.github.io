---
title: "Terraform at AI Speed: What Happens When Agents Multiply Your Runs?"
subtitle: "Why the queue grows faster than the work, and what to fix before you buy more workers."
date: 2026-12-31
series: terraform-and-source-control
topic: Builder's Toolkit
tags: ["Terraform", "Platform engineering", "Agentic AI", "Architecture"]
description: "How AI agents can multiply Terraform runs, where the queue builds up, and how to scale safely: fewer needless runs, an urgent lane, rate limits, then capacity."
full_text: true
hook: >-
  It’s Tuesday, and an assistant has opened forty small pull requests before lunch. Each one is tidy. Each one makes sense. At two o’clock a payment service starts failing, and an engineer has the fix ready in six minutes. It’s one line of Terraform. Then they look at the queue, and there are hundreds of runs in front of it.
questions:
  - q: "How does one small change turn into 300 runs?"
    a: "Every version of the change starts a plan in every workspace that watches the repository. Four versions and 60 workspaces make 240 plans. The merge adds 60 more runs."
  - q: "Why doesn’t doubling the workers fix the wait?"
    a: "Because it only helps when workers are the narrow place. In the model below, double the workers still left a typical wait of 79 minutes, against 15 before the surge."
  - q: "What’s the cheapest way to protect an urgent fix?"
    a: "Give it its own lane. It doesn’t make anyone else faster, but the fix stops waiting behind work that could happen tomorrow."
burning: "When runs are cheap and agents never get tired, what should set the speed limit?"
plot: >-
  The company in this story is invented, and so are its numbers. The pressure isn’t. We follow one change through the queue, find the three places where it gets stuck, and then test the usual fixes in a small model to see which ones earn their money.
climax: >-
  **The number of changes your people can read properly before they say yes.** Workers can be doubled in an afternoon. Careful attention can’t. If agents produce more plans than anyone can read, approval turns into a habit, and the queue has only moved to a place with no dashboard. So set the pace by your reviewers. Then use everything in this story to make sure each plan that reaches them is small, needed and worth reading.
---

## The surge is real, but measure your own

GitHub’s [2026 Octoverse report](https://blog.github.com/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/) says agents started more than 40% of pull requests by September, up from 17% in March. The jobs run by GitHub Actions more than tripled in a year.

That’s code in general. I haven’t found a public figure for Terraform runs alone, so treat any number you hear with care, and count your own. The mechanism is easy to see, though. Infrastructure code lives in the same repositories, and a pull request there does more than ask for a review. It starts work.

## How one change becomes 300 runs

Take a repository that serves 60 workspaces, where a workspace is one set of infrastructure with its own state. An assistant changes a shared file. Then it reads the review comments and improves its work three times.

By default, [each update to a pull request starts a fresh plan](https://developer.hashicorp.com/terraform/enterprise/workspaces/run/ui) in the workspaces connected to that branch. Four versions make 240 plans. The merge starts 60 more runs, one for each workspace.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 230" role="img" aria-label="One change to a shared file is updated four times. Each version starts a plan in 60 workspaces, which makes 240 plans. The merge then starts 60 more runs. The total is 300 runs." xmlns="http://www.w3.org/2000/svg"><defs><marker id="fo-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="10" y="90" width="130" height="50" rx="12"/><text x="75" y="111" class="sd-t">1 change</text><text x="75" y="128" class="sd-s">shared file</text></g>
<g class="sd-n sd-store"><rect x="200" y="8" width="170" height="46" rx="12"/><text x="285" y="29" class="sd-t">version 1</text><text x="285" y="46" class="sd-s">60 plans</text></g>
<g class="sd-n sd-store"><rect x="200" y="62" width="170" height="46" rx="12"/><text x="285" y="83" class="sd-t">version 2</text><text x="285" y="100" class="sd-s">60 plans</text></g>
<g class="sd-n sd-store"><rect x="200" y="116" width="170" height="46" rx="12"/><text x="285" y="137" class="sd-t">version 3</text><text x="285" y="154" class="sd-s">60 plans</text></g>
<g class="sd-n sd-store"><rect x="200" y="170" width="170" height="46" rx="12"/><text x="285" y="191" class="sd-t">version 4</text><text x="285" y="208" class="sd-s">60 plans</text></g>
<path class="sd-e" d="M140,115 H170 V31 H198" marker-end="url(#fo-a)"/>
<path class="sd-e" d="M140,115 H170 V85 H198" marker-end="url(#fo-a)"/>
<path class="sd-e" d="M140,115 H170 V139 H198" marker-end="url(#fo-a)"/>
<path class="sd-e" d="M140,115 H170 V193 H198" marker-end="url(#fo-a)"/>
<g class="sd-n sd-guard"><rect x="430" y="90" width="120" height="50" rx="12"/><text x="490" y="111" class="sd-t">merge</text><text x="490" y="128" class="sd-s">60 more runs</text></g>
<path class="sd-e" d="M370,31 H400 V115"/>
<path class="sd-e" d="M370,85 H400 V115"/>
<path class="sd-e" d="M370,139 H400 V115"/>
<path class="sd-e" d="M370,193 H400 V115"/>
<path class="sd-e" d="M400,115 H428" marker-end="url(#fo-a)"/>
<g class="sd-n sd-edge"><rect x="600" y="90" width="110" height="50" rx="12"/><text x="655" y="111" class="sd-t">300 runs</text><text x="655" y="128" class="sd-s">in total</text></g>
<path class="sd-e" d="M550,115 H598" marker-end="url(#fo-a)"/>
</svg><figcaption>One small change, 300 runs. Only the last 120 had anything new to say.</figcaption></figure>

A person might have pushed twice, after some thought. An agent doesn’t get tired and doesn’t mind being asked again. So the number of changes goes up, and so does the number of runs for each change. The two multiply.

<details class="fm-q"><summary>Couldn’t the agent run its plans locally instead?</summary><div><p>It can check formatting and validity locally, and it should. A real plan needs the current state and cloud credentials. Handing those to every agent’s workspace swaps a queue problem for a security problem.</p></div></details>

## Three narrow places

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 10 720 150" role="img" aria-label="Runs pass through three narrow places in turn: shared workers, the queue inside each workspace, and the cloud provider's API limits." xmlns="http://www.w3.org/2000/svg"><defs><marker id="np-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="10" y="30" width="110" height="50" rx="12"/><text x="65" y="51" class="sd-t">Runs</text><text x="65" y="68" class="sd-s">from everyone</text></g>
<g class="sd-n sd-guard"><rect x="160" y="30" width="150" height="50" rx="12"/><text x="235" y="51" class="sd-t">1 Workers</text><text x="235" y="68" class="sd-s">shared by all</text></g>
<g class="sd-n sd-guard"><rect x="350" y="30" width="160" height="50" rx="12"/><text x="430" y="51" class="sd-t">2 Workspace</text><text x="430" y="68" class="sd-s">one change at a time</text></g>
<g class="sd-n sd-guard"><rect x="550" y="30" width="160" height="50" rx="12"/><text x="630" y="51" class="sd-t">3 Cloud API</text><text x="630" y="68" class="sd-s">a limit per account</text></g>
<path class="sd-e" d="M120,55 H158" marker-end="url(#np-a)"/>
<path class="sd-e" d="M310,55 H348" marker-end="url(#np-a)"/>
<path class="sd-e" d="M510,55 H548" marker-end="url(#np-a)"/>
<text x="235" y="112" class="sd-el" text-anchor="middle">you can buy more</text>
<text x="430" y="112" class="sd-el" text-anchor="middle">you have to split it</text>
<text x="630" y="112" class="sd-el" text-anchor="middle">you have to slow down</text>
<path class="sd-e sd-dash" d="M235,84 V96 M430,84 V96 M630,84 V96"/>
<text x="360" y="145" class="sd-s">Adding workers helps with the first one only</text>
</svg><figcaption>Three narrow places. Widening one sends the crowd to the next.</figcaption></figure>

**1. The workers.** Everybody shares them. In Terraform Enterprise on Kubernetes, [the default is 10 agent jobs at once for each pod](https://developer.hashicorp.com/terraform/enterprise/deploy/kubernetes/scale/run-capacity), and you can set it as high as 50. This is the narrow place people think of first, because money can widen it.

**2. The workspace.** Each workspace [keeps its own queue and works through it in order](https://developer.hashicorp.com/terraform/enterprise/workspaces/run/remote-operations). A run that may change infrastructure waits for the one before it to finish. Plan-only runs don’t have to wait their turn here. If thirty changes are heading for the same workspace, a thousand workers won’t help.

**3. The cloud API.** Your provider limits how fast one account may call it. Amazon EC2, for example, [throttles each account in each Region](https://docs.aws.amazon.com/ec2/latest/devguide/ec2-api-throttling.html). Terraform itself makes [up to 10 operations at once in a single run](https://developer.hashicorp.com/terraform/cli/commands/plan) by default. Put a hundred runs on one account and they start failing for reasons that have nothing to do with the code. Then somebody, or something, retries them.

That last part is the trap. **An agent that sees a failed run tends to try again, and a retry is another run.**

## Testing the usual fixes

I didn’t want to guess, so I modelled it: one working day, 20 workers, 80 workspaces and 1,400 runs, bunched towards the middle of the day. Then I tripled the volume and tried each fix on its own. All the inputs are invented, and [the model is public](https://github.com/AbhishekJunnarkar/abhishekjunnarkar.github.io/blob/master/tools/run_queue_model.py) so that you can put in your own.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 246" role="img" aria-label="Typical wait in the model, in minutes. Normal volume 15. Three times the volume 315. With double the workers 79. With an urgent lane only 317. With needless plans removed 126. With all three 5." xmlns="http://www.w3.org/2000/svg"><defs><marker id="bc-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<text x="222" y="31" class="sd-el" style="font-size:13px" text-anchor="end">Normal volume</text>
<rect x="234" y="14" width="18" height="24" rx="4" fill="#4A78B0"/>
<text x="260" y="31" class="sd-el" style="font-size:13px;font-weight:600">15 min</text>
<text x="222" y="69" class="sd-el" style="font-size:13px" text-anchor="end">Three times the volume</text>
<rect x="234" y="52" width="388" height="24" rx="4" fill="#d99a3a"/>
<text x="630" y="69" class="sd-el" style="font-size:13px;font-weight:600">315 min</text>
<text x="222" y="107" class="sd-el" style="font-size:13px" text-anchor="end">+ double the workers</text>
<rect x="234" y="90" width="97" height="24" rx="4" fill="#4A78B0"/>
<text x="339" y="107" class="sd-el" style="font-size:13px;font-weight:600">79 min</text>
<text x="222" y="145" class="sd-el" style="font-size:13px" text-anchor="end">+ urgent lane only</text>
<rect x="234" y="128" width="390" height="24" rx="4" fill="#4A78B0"/>
<text x="632" y="145" class="sd-el" style="font-size:13px;font-weight:600">317 min</text>
<text x="222" y="183" class="sd-el" style="font-size:13px" text-anchor="end">+ needless plans removed</text>
<rect x="234" y="166" width="155" height="24" rx="4" fill="#4A78B0"/>
<text x="397" y="183" class="sd-el" style="font-size:13px;font-weight:600">126 min</text>
<text x="222" y="221" class="sd-el" style="font-size:13px" text-anchor="end">+ all three</text>
<rect x="234" y="204" width="6" height="24" rx="4" fill="#3fa576"/>
<text x="248" y="221" class="sd-el" style="font-size:13px;font-weight:600">5 min</text>
</svg><figcaption>Typical wait for a run in the model, in minutes. Each “+” starts from three times the volume.</figcaption></figure>

**Three times the volume didn’t mean three times the wait.** The typical wait went from 15 minutes to more than five hours. A little arithmetic explains it. A run takes about five minutes, so 20 workers can finish roughly 1,900 in eight hours. The tripled day brings 4,200. Once more arrives than can leave, the queue grows all day.

**Doubling the workers helped, but it wasn’t enough.** Forty workers can finish about 3,800 runs. That’s still short of 4,200, and the bill has doubled. The typical wait was 79 minutes.

**The urgent lane did nothing for the average.** It did everything for the engineer at two o’clock. Production fixes went from a typical wait of almost five hours to less than a minute, at no cost in workers.

**Removing needless plans did more than I expected.** I assumed that half the plans had no reader, because a newer version had replaced them or the change didn’t touch that workspace. That’s an assumption, so check yours. The day shrank to about 2,550 runs without losing anything a person would have used.

**Together, they beat the original day.** The typical wait was 5 minutes with three times the volume.

<details class="fm-q"><summary>Isn’t it dangerous to skip plans?</summary><div><p>It would be if you guessed. The safe version skips only what can’t matter: a plan for a commit that has been replaced, or a workspace whose files didn’t change. The final version of every change still gets its plan before anyone approves it.</p></div></details>

## What I’d do, in this order

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 25 720 90" role="img" aria-label="Four steps in order: remove needless runs, give urgent work its own lane, limit every caller, then add workers." xmlns="http://www.w3.org/2000/svg"><defs><marker id="or-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-store"><rect x="10" y="45" width="150" height="50" rx="12"/><text x="85" y="66" class="sd-t">1 Remove</text><text x="85" y="83" class="sd-s">runs nobody reads</text></g>
<g class="sd-n sd-store"><rect x="195" y="45" width="150" height="50" rx="12"/><text x="270" y="66" class="sd-t">2 Separate</text><text x="270" y="83" class="sd-s">urgent work</text></g>
<g class="sd-n sd-store"><rect x="380" y="45" width="150" height="50" rx="12"/><text x="455" y="66" class="sd-t">3 Limit</text><text x="455" y="83" class="sd-s">every caller</text></g>
<g class="sd-n sd-client"><rect x="565" y="45" width="145" height="50" rx="12"/><text x="637.5" y="66" class="sd-t">4 Add</text><text x="637.5" y="83" class="sd-s">workers, last</text></g>
<path class="sd-e" d="M160,70 H193" marker-end="url(#or-a)"/>
<path class="sd-e" d="M345,70 H378" marker-end="url(#or-a)"/>
<path class="sd-e" d="M530,70 H563" marker-end="url(#or-a)"/>
</svg><figcaption>The order matters. Each step makes the next one cheaper.</figcaption></figure>

**1. Remove the runs nobody reads.** Tell each workspace [which files and folders matter to it](https://developer.hashicorp.com/terraform/enterprise/workspaces/run/ui). Turn on the setting that [cancels unfinished plans when a newer commit arrives](https://developer.hashicorp.com/terraform/enterprise/users-teams-organizations/organizations/vcs-speculative-plan-management). Ask agents to check formatting and validity before they push.

**2. Give urgent work its own lane.** Keep some workers for production fixes. Decide today who may use them, because everybody’s work is urgent on a bad day.

**3. Limit every caller, and agents most of all.** Give each agent its own identity, a cap on open changes and a budget for retries. When the platform is struggling, a quick “not now” is kinder than a slow failure.

**4. Then add workers.** By now you’re paying for work that somebody needs. Check the cloud limits first, or you’ll only fail faster.

If one workspace is still slow after all this, it’s doing too much. Split it. That’s a design job, and no setting will do it for you.

## Volume is also a risk

Waiting is the visible problem. Three others grow quietly beside it:

- **Wide permissions.** A run holds cloud credentials. More runs mean more chances for a broad one to be misused, so make them narrow and short-lived.
- **Repeated mistakes.** An agent that misunderstands a rule can repeat the same mistake across forty repositories before anyone sees the first.
- **Tired approval.** The fortieth plan of the day doesn’t get the attention that the first one did.

HashiCorp’s guidance, [as reported by InfoQ](https://infoq.com/news/2026/09/hcp-terraform-ai-driven-control), draws a sensible line. Agents propose changes, and Terraform’s controls govern them. An agent shouldn’t approve its own work or loosen the policies that check it.

<details class="fm-q"><summary>Can policy checks replace the reviewer?</summary><div><p>They can replace part of the reading. A rule is better than a person at spotting an open port or a missing tag, and it never gets bored. It can’t tell you whether the change is a good idea.</p></div></details>

## What I’ve learned beside a busy platform

In my current role I work next to a Terraform platform that handles 80,000 to 100,000 runs a day, which is about one every second. My team built an [MCP server that lets AI assistants ask it questions](/field-manual/mcp-server-design/), such as why a run failed.

Two choices from that work apply here. We made it read-only, so an assistant can explain a run but can’t start one. And we put rate limits and [circuit breakers](/field-manual/circuit-breakers/) between the assistants and the platform, because AI clients loop and retry in a way that people don’t. The new convenience must never slow down the thing everyone depends on.

There’s a useful side effect. When an engineer can find out in seconds why a run failed, they have less reason to run it again just to see.

## Four numbers to find this week

1. How many runs does one merged change cause, on average?
2. What share of your plans were replaced before anybody opened them?
3. How long did your last urgent fix wait, from ready to running?
4. Which workspace has the longest queue of its own?

If you can only get one, get the second. It tells you how much capacity you already own.

That leaves the engineer with the payment fix. In the improved version their run starts in under a minute. The forty pull requests are still open, though, and somebody has to approve them.
