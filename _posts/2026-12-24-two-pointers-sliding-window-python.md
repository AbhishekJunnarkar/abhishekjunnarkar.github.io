---
title: "Two Pointers and Sliding Window: How Do You Stop Checking Everything Twice?"
subtitle: "Three small tricks that turn a loop inside a loop into a single walk."
date: 2026-12-24
minutes: 7
series: python-one-question-at-a-time
tags: ["Python", "Algorithms"]
description: "Two pointers on sorted data, a sliding window over a run of items, and running totals, each explained with a small Python example you can trace by hand."
full_text: true
hook: >-
  You have a thousand parcels and a van that carries exactly forty kilos in two pieces. Check every pair, and you'll make about half a million comparisons. Sort them first, put one finger at each end, and you'll need fewer than a thousand. What do the fingers know?
questions:
  - "Why does sorting let you throw away so many pairs at once?"
  - "How does a window know when to shrink?"
  - "What if the question is about totals between two points?"
burning: "How do you recognise, in the first minute, that a problem wants one of these?"
plot: >-
  We'll solve three small puzzles from the parcel company. Each has an obvious answer with a loop inside a loop, and a better one that walks through the data once.
climax: >-
  **Look for sorted data, or for the words "in a row".** A pair in sorted data wants two fingers. The longest or shortest run wants a window. Many questions about totals between two points want running totals. And whenever your inner loop repeats work the outer loop has just done, one of the three is probably waiting.
---

## Two fingers on a sorted list

Put one finger on the lightest parcel and one on the heaviest, and add them up. If the total is too small, the lightest parcel is no use to anyone. It has just been paired with the heaviest one available, and it still wasn't enough. So move the left finger up. If the total is too large, the same reasoning removes the heaviest parcel. Move the right finger down.

Each step throws away a parcel, and every pair it could have been part of. That's why the walk is so short.

```python
def pair_for(weights, target):
    weights = sorted(weights)
    left, right = 0, len(weights) - 1
    while left < right:
        total = weights[left] + weights[right]
        if total == target:
            return weights[left], weights[right]
        if total < target:
            left += 1
        else:
            right -= 1
    return None

print(pair_for([22, 5, 31, 18, 9, 27], 40))
print(pair_for([22, 5, 31], 40))
```

```text
(9, 31)
None
```

<div class="st-eg" markdown="1">

Walk through it with a target of twenty. The weights are three, eight, twelve and fifteen. Three and fifteen make eighteen: too little, so drop the three. Eight and fifteen make twenty-three: too much, so drop the fifteen. Eight and twelve make twenty. Three looks, and there were six possible pairs.

```python
print(pair_for([3, 8, 12, 15], 20))
```

```text
(8, 12)
```

</div>

The walk itself is order n. The sort before it is order n log n, and that's the larger part. If you need the original positions, or can't sort, there's another way: walk once with a dictionary, and for each parcel ask whether you've already seen its partner. That uses more memory, and no sorting.

```python
def positions_for(weights, target):
    seen = {}
    for i, kg in enumerate(weights):
        if target - kg in seen:
            return seen[target - kg], i
        seen[kg] = i
    return None

print(positions_for([22, 5, 31, 18, 9, 27], 40))
```

```text
(0, 3)
```

It found a different pair, 22 and 18, because it met that one first. Both answers are right. If only one is allowed, the question should have said so, and it's worth asking.

## A window that breathes

Now a question about things in a row. A sorter can handle parcels totalling up to fifty kilos without a rest. What's the longest unbroken run?

Keep a window with a left edge and a right edge. Move the right edge one step at a time, and add the new parcel. While the total is too heavy, drop parcels from the left. After each step, the window is legal again, so measure it.

```python
def longest_run(weights, most):
    left = total = best = 0
    for right, kg in enumerate(weights):
        total += kg
        while total > most:
            total -= weights[left]
            left += 1
        best = max(best, right - left + 1)
    return best

print(longest_run([10, 20, 15, 5, 30, 5, 5, 5], 50))
```

```text
5
```

It looks like a loop inside a loop, but count the moves. Each parcel enters the window once, and leaves at most once. That's two moves per parcel, so the work is still order n.

<div class="st-eg" markdown="1">

The limit is ten kilos, and the parcels weigh four, five, three and two. Four fits. Four and five make nine, which fits. Add the three and it's twelve, too heavy, so the four leaves and it's eight. Add the two and it's ten. The best run is three parcels long: five, three and two.

```python
print(longest_run([4, 5, 3, 2], 10))
```

```text
3
```

</div>

There's a condition hiding here. Dropping a parcel must make the total smaller. If some weights could be negative, shrinking might not help, and the window would lose its way.

## Running totals

The last puzzle has many questions about the same data. How many parcels came between Tuesday and Thursday? Between Monday and Friday? Adding up each time repeats the same work.

So add up once, and keep the total after every day. The answer to any question is then one subtraction: the total at the end, minus the total before the start.

<div class="st-eg" markdown="1">

Your car already does this. The meter reads twelve thousand when you leave home and twelve thousand three hundred when you arrive. You drove three hundred kilometres. Nobody added up the streets.

</div>

```python
from itertools import accumulate

daily = [12, 7, 20, 9, 14]
running = [0, *accumulate(daily)]

def between(first, last):
    return running[last + 1] - running[first]

print(running)
print(between(1, 3), between(0, 4))
```

```text
[0, 12, 19, 39, 48, 62]
36 62
```

The zero at the front isn't decoration. It makes the sum work when the range starts on the first day. It's a small detail, and it removes a special case.

## Check yourself on the edges

These methods go wrong at the ends. Before trusting your code, try four inputs: an empty list, a single item, a case where the whole list is the answer, and a case where nothing is.

```python
print(pair_for([], 40), longest_run([], 50), longest_run([5, 5], 50), longest_run([60, 70], 50))
```

```text
None 0 2 0
```

If strings are what you're working with, the same ideas appear in my story on [string patterns](/stories/string-patterns/).

## Explain it in your own words

<details class="fm-q"><summary>Why is it safe to drop the lightest parcel when the total is too small?</summary><div><p>It was paired with the heaviest one left. If that isn’t enough, no other partner will be.</p></div></details>
<details class="fm-q"><summary>Why is the window order n when it has a loop inside a loop?</summary><div><p>The left edge only ever moves forward. Across the whole run, each item is added once and removed at most once.</p></div></details>
<details class="fm-q"><summary>What do running totals cost?</summary><div><p>One pass and one extra list. After that, every range is a single subtraction. If the data changes often, they’d have to be rebuilt.</p></div></details>
