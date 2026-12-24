---
title: "Dynamic Programming in Python: How Do You Stop Solving the Same Problem Twice?"
subtitle: "A frightening name for a simple habit, writing the answer down."
date: 2026-12-24
minutes: 6
series: python-one-question-at-a-time
tags: ["Python", "Algorithms"]
description: "From a slow recursion to a memo to a table, using one small postage puzzle, and why the greedy answer can be wrong."
full_text: true
hook: >-
  You need fourteen rupees of postage, and you have plenty of stamps worth one, seven and ten. Take the biggest first: a ten, then four ones. Five stamps. It feels right, and it isn't the best. Two sevens would have done.
questions:
  - "Why does taking the biggest first fail?"
  - "How can one extra line make a program a thousand times faster?"
  - "How do you get the choice itself, and not just the count?"
burning: "How do you tell that a problem is this kind of problem?"
plot: >-
  The method behind the right answer has a grand name, and a reputation for being hard. We'll arrive at it in three small steps: say the problem in words, write down answers so that you never repeat yourself, and then fill a table from the bottom up.
climax: >-
  **The best answer is made of best answers to smaller versions, and those smaller versions keep coming back.** You need both halves. If the small ones never repeat, plain recursion is enough. If they do, write each one down the first time. That's the whole of dynamic programming.
---

## Why the greedy way fails

Taking the biggest that fits is called a greedy method. It makes the best choice for this moment, and never looks back. Sometimes that's perfect. With stamps of one, seven and ten, it isn't. The ten leaves four, and four can only be made with ones.

To be sure, we have to consider every possible last stamp.

## Say it in words first

Suppose somebody hands you the best way to make fourteen. Look at its last stamp. If it was a ten, the rest is the best way to make four. If it was a seven, the rest is the best way to make seven. If it was a one, the rest is the best way to make thirteen.

We don't know which it was, so try all three, and keep the smallest. The best for fourteen is one stamp, plus the best of those three smaller answers. And zero rupees needs zero stamps.

That sentence is the solution. The code only writes it down.

```python
calls = 0

def slow(amount, stamps=(1, 7, 10)):
    global calls
    calls += 1
    if amount == 0:
        return 0
    return 1 + min(slow(amount - s) for s in stamps if s <= amount)

print(slow(14), "stamps")
calls = 0
slow(40)
print(calls, "calls for forty rupees")
```

```text
2 stamps
61083 calls for forty rupees
```

It's correct, and it's painfully slow. To make forty, it works out the answer for thirty, and for thirty-three, and each of those works out twenty-three again. The same small questions come back again and again.

## Write it down

So keep a note of each answer the first time. In Python, that's one line above the function. It's called memoisation, and it only means keeping a memo.

```python
from functools import cache

fresh = 0

@cache
def fewest(amount, stamps=(1, 7, 10)):
    global fresh
    fresh += 1
    if amount == 0:
        return 0
    return 1 + min(fewest(amount - s) for s in stamps if s <= amount)

print(fewest(40), "stamps, worked out", fresh, "amounts")
```

```text
4 stamps, worked out 41 amounts
```

The logic didn't change by a single word. Each amount is now worked out once. That gives us an easy way to say how much work there is: the number of different questions, times the number of choices in each. Here it's the amount times the number of stamps.

## Fill a table

The memo starts at the top and works down. You can also start at the bottom and work up. Find the best for one rupee, then for two, and so on. By the time you reach any amount, everything it needs is already in the table.

This version has no deep calls, so it can't hit Python's limit on them. It also makes two improvements. It copes with amounts that can't be made at all. And it remembers which stamp was chosen, so we can read out the answer and not only its size.

```python
def best_stamps(amount, stamps):
    impossible = amount + 1
    fewest = [0] + [impossible] * amount
    last = [None] * (amount + 1)
    for a in range(1, amount + 1):
        for s in stamps:
            if s <= a and fewest[a - s] + 1 < fewest[a]:
                fewest[a] = fewest[a - s] + 1
                last[a] = s
    if fewest[amount] == impossible:
        return None
    chosen = []
    while amount:
        chosen.append(last[amount])
        amount -= last[amount]
    return chosen

print(best_stamps(14, [1, 7, 10]))
print(best_stamps(40, [1, 7, 10]))
print(best_stamps(5, [2, 4]))
```

```text
[7, 7]
[10, 10, 10, 10]
None
```

To read the choices, walk backwards. Look up the last stamp for fourteen, take it off, and look up what's left. It's the same idea as following a route home.

The starting value matters. One more than the amount works as "impossible", because no honest answer could need that many stamps.

## Three questions to begin with

When you meet a new one, don't reach for a table. Answer these in plain words first.

- **What's the smaller question?** Here it's "the fewest stamps for this amount". Most of the difficulty is in finding this sentence.
- **What are the choices at each step?** Here it's which stamp came last.
- **Where does it end?** Here it's zero rupees, which needs no stamps.

If you can say those three things, the recursive version writes itself. Add the memo, and you're usually finished. Build the table if you need it to be leaner, or if the calls go too deep.

The same three answers fit many puzzles. How many edits turn one word into another? Which parcels give the most value for a van's limit? What's the longest pattern shared by two texts? The smaller question changes. The method doesn't.

## Explain it in your own words

<details class="fm-q"><summary>Why isn’t “biggest first” always right?</summary><div><p>It never reconsiders. A large first choice can leave a remainder that’s expensive to make, when two middling choices would have fitted exactly.</p></div></details>
<details class="fm-q"><summary>What does the memo change?</summary><div><p>Only the amount of repeated work. The logic is the same, but each smaller question is answered once and then looked up.</p></div></details>
<details class="fm-q"><summary>When is a table better than a memo?</summary><div><p>When the calls would go too deep, or when you can save memory by keeping only the latest part of the table. The memo is usually easier to write correctly.</p></div></details>
