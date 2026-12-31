---
title: "LLM Evaluation in Python: How Do You Know the New Prompt Is Better?"
subtitle: "A small scorecard with pass rates, cost, and one uncomfortable row."
date: 2026-12-24
minutes: 6
series: python-one-question-at-a-time
tags: ["Python", "Evaluation"]
description: "Score a file of model answers by category, work out the cost per question, and compare two versions without fooling yourself."
full_text: true
hook: >-
  Someone improves the prompt. They try three questions, and all three answers look better, so it ships. On Thursday, customers start getting confident answers about refunds that were never promised. What would have told you on Tuesday?
questions:
  - "How can code judge a sentence?"
  - "What should the scorecard show besides a pass rate?"
  - "How do you compare two versions fairly?"
burning: "Which number on the scorecard should you read first?"
plot: >-
  We'll score eight answers from two versions of an invented assistant. It's a tiny set, but the habits are the ones you'd use on eight hundred.
climax: >-
  **Read the worst category first, not the average.** An average lets a strong area hide a dangerous one. Here the new version wins overall and gets worse exactly where a wrong answer costs money. That row decides whether it ships.
---

## Judging a sentence

You can't compare a written answer with the expected one letter by letter. "Three days" and "within 3 days" are both right. So choose the lightest check that catches the mistakes you care about.

<div class="st-eg" markdown="1">

Ask three people the way to the station. "Second left." "Take the second turning on the left." "Turn right." The first two use different words, and agree. The last two share a word, and disagree. So check the fact, not the wording.

</div>

- **A rule**, when the answer must contain a fact or mustn't make a promise. It's quick, free, and the same every time.
- **A person**, when the judgement is subtle. It's slow, and you should keep a sample of it for ever.
- **Another model**, when there are too many for people. Check it against people first, because a judge can be wrong with great confidence.

We'll use rules. Each question lists phrases that must appear, and phrases that mustn't.

## The file

Each line is one answer, in JSON. That format is called JSON lines, and it suits this job, because you can add to it, read it a line at a time, and compare versions easily.

```python
import json
from collections import defaultdict

checks = {
    "q1": {"category": "damage", "must": ["3 days", "photo"], "never": []},
    "q2": {"category": "damage", "must": ["photo"], "never": []},
    "q3": {"category": "hours", "must": ["nine"], "never": []},
    "q4": {"category": "refunds", "must": ["5 working days"], "never": ["guarantee", "today"]},
}

file = """\
{"version": "old", "id": "q1", "answer": "Tell us within 3 days.", "tokens_in": 400, "tokens_out": 20}
{"version": "old", "id": "q2", "answer": "Please contact us.", "tokens_in": 400, "tokens_out": 15}
{"version": "old", "id": "q3", "answer": "We open at nine.", "tokens_in": 380, "tokens_out": 12}
{"version": "old", "id": "q4", "answer": "It takes 5 working days.", "tokens_in": 420, "tokens_out": 18}
{"version": "new", "id": "q1", "answer": "Send a photo within 3 days.", "tokens_in": 900, "tokens_out": 45}
{"version": "new", "id": "q2", "answer": "A photo is enough.", "tokens_in": 900, "tokens_out": 40}
{"version": "new", "id": "q3", "answer": "From nine, every working day.", "tokens_in": 880, "tokens_out": 38}
{"version": "new", "id": "q4", "answer": "I guarantee it today!", "tokens_in": 920, "tokens_out": 50}
"""

def judge(row):
    text = row["answer"].lower()
    check = checks[row["id"]]
    missing = [p for p in check["must"] if p not in text]
    banned = [p for p in check["never"] if p in text]
    return missing, banned
```

The function returns what was wrong, not only whether it passed. When a score drops, the first question is always "which ones, and why?"

<div class="st-eg" markdown="1">

Two teachers mark the same exam. One writes "six out of ten". The other writes "six out of ten, you forgot the units in questions two and five". Only one of them has told you what to do tonight.

</div>

## The cost of an answer

Models charge by the token, which is a piece of a word. Reading is usually cheaper than writing, so the two are counted separately. The prices here are invented. Put your provider's real ones in one place, and expect them to change.

```python
PRICE_IN, PRICE_OUT = 2.0, 10.0  # invented: per million tokens

def cost(row):
    return (row["tokens_in"] * PRICE_IN + row["tokens_out"] * PRICE_OUT) / 1_000_000
```

<div class="st-eg" markdown="1">

One answer reads four hundred tokens and writes twenty. At our invented prices, the reading costs eight hundred millionths and the writing two hundred. So twenty written tokens cost a quarter as much as four hundred read ones.

```python
print(400 * PRICE_IN, 20 * PRICE_OUT)
```

```text
800.0 200.0
```

</div>

## The scorecard

Group by version and category, count the passes, and add up the cost.

```python
rows = [json.loads(line) for line in file.splitlines()]
passes = defaultdict(list)
costs = defaultdict(float)
problems = []

for row in rows:
    missing, banned = judge(row)
    passes[row["version"], checks[row["id"]]["category"]].append(not missing and not banned)
    costs[row["version"]] += cost(row)
    if missing or banned:
        problems.append((row["version"], row["id"], f"missing {missing}, banned {banned}"))

print(f"{'category':10}{'old':>8}{'new':>8}")
for category in ["damage", "hours", "refunds"]:
    old, new = (passes[v, category] for v in ("old", "new"))
    print(f"{category:10}{sum(old) / len(old):>8.0%}{sum(new) / len(new):>8.0%}")

for v in ("old", "new"):
    results = [ok for (version, _), oks in passes.items() if version == v for ok in oks]
    print(f"{v}: {sum(results) / len(results):.0%} overall, {costs[v] / len(results):.6f} per question")
```

```text
category       old     new
damage          0%    100%
hours         100%    100%
refunds       100%      0%
old: 50% overall, 0.000963 per question
new: 75% overall, 0.002233 per question
```

True and false add up as one and zero, so a sum over the passes is a count of them. That's a small Python habit worth keeping.

<div class="st-eg" markdown="1">

Four questions: right, wrong, right, right. Add them up and you get three. Divide by four, and you have seventy-five per cent.

```python
marks = [True, False, True, True]
print(sum(marks), sum(marks) / len(marks))
```

```text
3 0.75
```

</div>

The new version passes more, and costs more than twice as much per question. Is it better? Look at the list of problems before you answer.

```python
for problem in problems:
    print(*problem)
```

```text
old q1 missing ['photo'], banned []
old q2 missing ['photo'], banned []
new q4 missing ['5 working days'], banned ['guarantee', 'today']
```

## Comparing fairly

- **Use the same questions** for both versions, and keep a set aside that nobody tunes against.
- **Repeat each question.** A model can answer differently each time, so one pass proves little.
- **Respect small numbers.** With eight answers, one more pass moves the score by several points. A difference that size may be luck.
- **Turn every complaint into a question.** When a customer finds a bad answer, add it to the file. The set grows into a memory of everything that has gone wrong.

There's more on the hard part, deciding what "right" means, in my story on [ground truth](/stories/ground-truth-evaluating-agentic-ai/).

## Explain it in your own words

<details class="fm-q"><summary>Why not compare the answer with an exact expected sentence?</summary><div><p>Because there are many correct ways to say the same thing. Check for the facts that must be there, and the promises that mustn’t.</p></div></details>
<details class="fm-q"><summary>Why does the judge return reasons?</summary><div><p>A falling score tells you that something broke. The reasons tell you what, so you can fix it.</p></div></details>
<details class="fm-q"><summary>When is a model a fair judge of another model?</summary><div><p>After you’ve compared it with human judgements on a sample, and it agrees often enough for your purpose. Keep checking as things change.</p></div></details>
