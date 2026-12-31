---
title: "Binary Search and Heaps: How Do You Find the Best Without Sorting Everything?"
subtitle: "Halving, guessing well, and keeping only the few that matter."
date: 2026-12-24
minutes: 8
series: python-one-question-at-a-time
tags: ["Python", "Algorithms"]
description: "Binary search with bisect and by hand, searching for an answer rather than an item, and using heapq to keep the top few of a very long list."
full_text: true
hook: >-
  Think of a number between one and a million. I'll find it in twenty questions, every time, if you'll only tell me "higher" or "lower". It isn't luck. It's one of the most useful ideas in computing, and most of us get it slightly wrong the first time we write it.
questions:
  - "Why is binary search so easy to get wrong?"
  - "Can you search for something that isn’t in any list?"
  - "How do you keep the top three of a million?"
burning: "What has to be true before you’re allowed to throw half away?"
plot: >-
  We'll write the halving search carefully, let Python do it for us, and then point it at a question with no list at all. After that, we'll meet its cousin, the heap, which finds the best few without putting the rest in order.
climax: >-
  **The answers must flip only once.** Line up every choice, and ask the same yes or no question of each. If it goes no, no, no, yes, yes, yes, you may halve. A sorted list is just the most familiar case of that.
---

## Halving, carefully

Look at the middle of a sorted list. If what you want is larger, the whole left half is out. If not, the right half is out. Do it again with what's left. A thousand items take about ten looks, and a million take about twenty.

<div class="st-eg" markdown="1">

Between one and a hundred, I'm thinking of thirty. Fifty? Lower. Twenty-five? Higher. Thirty-seven? Lower. Thirty-one? Lower. Twenty-eight? Higher. Twenty-nine? Higher. So it's thirty. Six questions, and a hundred numbers are down to one.

</div>

The mistakes are all at the edges. Does the right end count? Do you move to the middle, or one past it? I find it best to choose one version, understand it, and always write that one.

Mine finds the first position where the item is at least the target. The search area starts at `low` and stops just before `high`.

```python
def first_at_least(items, target):
    low, high = 0, len(items)
    while low < high:
        middle = (low + high) // 2
        if items[middle] < target:
            low = middle + 1
        else:
            high = middle
    return low

times = [9, 10, 10, 12, 15]
print([first_at_least(times, t) for t in (10, 11, 16)])
```

```text
[1, 3, 5]
```

If the middle item is too small, it can't be the answer, so step past it. Otherwise it might be the answer, so keep it. The area shrinks every time, so the loop always ends. And when nothing is large enough, you get the length of the list, which is a clear signal.

<div class="st-eg" markdown="1">

Look for the first time that's ten or later, in nine, ten, ten, twelve and fifteen. The middle is ten. It might be the answer, but there may be an earlier ten, so keep it and look left. That's why the function answers position one, and not position two.

</div>

In everyday code, use `bisect` from the standard library. `bisect_left` is exactly the function above. `bisect_right` gives the position after any equal items, so the difference between them counts how many there are.

```python
from bisect import bisect_left, bisect_right

print(bisect_left(times, 10), bisect_right(times, 10))
print("how many at ten:", bisect_right(times, 10) - bisect_left(times, 10))
```

```text
1 3
how many at ten: 2
```

## Searching for an answer

Here's the surprising part. You can search a range of possible answers, not only a list of items.

A sorting belt must clear five sacks in eight hours. It works on one sack at a time, and a part hour counts as a whole one. What's the slowest speed, in parcels an hour, that finishes in time?

<div class="st-eg" markdown="1">

You're choosing how fast to cycle to the station. At eight kilometres an hour you miss the train. At twenty you make it. You don't try every speed. Try fourteen: made it. Try eleven: missed. Now you know it's between eleven and fourteen.

</div>

A formula would be awkward. But checking one speed is easy: add up the hours. If a speed is fast enough, every higher speed is too. So the possible speeds run from "too slow" to "fast enough", and we can halve them.

```python
from math import ceil

def slowest_speed(sacks, hours):
    if hours < len(sacks):
        return None
    low, high = 1, max(sacks)
    while low < high:
        middle = (low + high) // 2
        if sum(ceil(s / middle) for s in sacks) <= hours:
            high = middle
        else:
            low = middle + 1
    return low

print(slowest_speed([30, 11, 23, 4, 20], hours=8))
```

```text
15
```

At fifteen an hour, the sacks take two, one, two, one and two hours, which makes eight. At fourteen, the first sack spills into a third hour, and the total becomes nine. So fifteen is the edge. We found it by checking five speeds or so, not thirty.

## The heap: the best few, and nothing more

Now a different question. A million parcels went out this year. Which three were heaviest? Sorting a million to read three is a lot of tidying for a short answer.

A heap is a list arranged so that the smallest item is always at the front. Adding an item or taking the front one costs about log n steps. The rest isn't in order, and doesn't need to be.

To keep the three largest, hold a heap of three. The front is the weakest of your current top three. When something bigger arrives, it replaces the front. Everything else can be ignored at a glance.

```python
import heapq

def top(items, k):
    heap = []
    for item in items:
        if len(heap) < k:
            heapq.heappush(heap, item)
        elif item > heap[0]:
            heapq.heapreplace(heap, item)
    return sorted(heap, reverse=True)

weights = [4, 18, 2, 31, 9, 27, 13]
print(top(weights, 3), heapq.nlargest(3, weights))
```

```text
[31, 27, 18] [31, 27, 18]
```

It feels backwards at first: to keep the largest, you use a heap that shows you the smallest. But the smallest of your winners is exactly the one you'd replace. `nlargest` does all this for you, and accepts a `key`.

<div class="st-eg" markdown="1">

A podium has three places. The heights are eighteen, twenty-seven and thirty-one. A thirteen arrives. It only has to look at the lowest step, eighteen, and it goes home. A twenty arrives, and the eighteen steps down. Nobody ever needs to ask the winner.

```python
print(top([18, 27, 31, 13, 20], 3))
```

```text
[31, 27, 20]
```

</div>

## A heap as a to-do list

The other great use of a heap is a queue where urgency matters more than arrival. Put in pairs, with the priority first. Add a counter in the middle, so that equal priorities come out in the order they arrived, and Python never has to compare the jobs themselves.

```python
from itertools import count

order = count()
jobs = []
for priority, job in [(2, "Pune van"), (1, "medicine"), (2, "Surat van")]:
    heapq.heappush(jobs, (priority, next(order), job))

print([heapq.heappop(jobs)[2] for _ in range(3)])
```

```text
['medicine', 'Pune van', 'Surat van']
```

## Which one, when?

- **You'll search the same data many times:** sort once, then use binary search.
- **You want the top few of a long list, or a stream:** a heap of that size.
- **You want everything in order:** just sort it.
- **You're looking for the smallest amount that works:** try halving the possible answers.

## Explain it in your own words

<details class="fm-q"><summary>Why does halving a million items take only about twenty steps?</summary><div><p>Each step leaves half as many. A million halved twenty times is about one.</p></div></details>
<details class="fm-q"><summary>Why use a heap that shows the smallest item to find the largest ones?</summary><div><p>The front is the weakest of the current winners. That’s the one to compare with each newcomer, and the one to replace.</p></div></details>
<details class="fm-q"><summary>How can you do a binary search without a list?</summary><div><p>Search a range of possible answers. You need a check that says yes or no for each one, and that changes from no to yes at a single point.</p></div></details>
