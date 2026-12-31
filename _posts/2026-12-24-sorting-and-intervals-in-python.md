---
title: "Sorting in Python: How Can Putting Things in Order Solve Half the Problem?"
subtitle: "Sort keys, stability, and merging delivery slots that overlap."
date: 2026-12-24
minutes: 6
series: python-one-question-at-a-time
tags: ["Python", "Algorithms"]
description: "How to sort by several things at once, why a stable sort is useful, and how sorting first makes overlapping time slots easy to merge and count."
full_text: true
hook: >-
  Seven customers have asked for a delivery slot. Some of the slots overlap, some touch, and one sits entirely inside another. Compare each with every other, and your head starts to spin. Put them in order of starting time, and the answer almost reads itself.
questions:
  - "How do you sort by two things, one up and one down?"
  - "Why does it matter that a sort is stable?"
  - "How many vans do you need at the busiest moment?"
burning: "How do you know what to sort by?"
plot: >-
  We'll learn to tell Python what "in order" means. Then we'll use it on two problems that look hard and become simple: merging slots that overlap, and finding the busiest moment of the day.
climax: >-
  **Sort by whatever lets you decide using only the last thing you saw.** Sorted by start, a new slot can only touch the latest merged one, so you never look further back. If your order still makes you search backwards, you've sorted by the wrong thing.
---

## Telling Python what order means

`sorted` takes a `key`, a function that says what to compare. If the key gives back a tuple, Python compares the first part, and uses the second only when the first is equal. So a tuple means "sort by this, and then by that".

<div class="st-eg" markdown="1">

A phone book does exactly this. It compares surnames first. Only when two people are both called Rao does it look at the first name. The tuple is surname, then first name.

```python
people = [("Rao", "Ravi"), ("Das", "Meera"), ("Rao", "Asha")]
print(sorted(people))
```

```text
[('Das', 'Meera'), ('Rao', 'Asha'), ('Rao', 'Ravi')]
```

</div>

To reverse a number, put a minus sign in front of it.

```python
parcels = [("Pune", 3), ("Delhi", 9), ("Pune", 8), ("Delhi", 2)]

print(sorted(parcels, key=lambda p: (p[0], -p[1])))
```

```text
[('Delhi', 9), ('Delhi', 2), ('Pune', 8), ('Pune', 3)]
```

City goes from A to Z, and within each city the heaviest comes first. You can't put a minus sign in front of text, though. For that, there's another way.

## Stable is a quiet promise

Python's sort is stable. When two items have equal keys, they stay in the order they were in before. It sounds like a small thing, and it lets you sort in rounds: first by the least important thing, and last by the most important.

<div class="st-eg" markdown="1">

Meera and Ravi both have two parcels, and Meera arrived first. Sort the queue by number of parcels, and Meera is still ahead of Ravi. An unstable sort might swap them for no reason, and Ravi would be delighted.

</div>

```python
by_weight = sorted(parcels, key=lambda p: p[1])
print(sorted(by_weight, key=lambda p: p[0], reverse=True))
```

```text
[('Pune', 3), ('Pune', 8), ('Delhi', 2), ('Delhi', 9)]
```

The cities run backwards, and the weights inside each city still run upwards, because the second sort didn't disturb them. Even with `reverse`, equal items keep their order.

Sorting takes order n log n steps. For a million items, that's about twenty million, which is nothing beside the million times a million that comparing every pair would cost.

## Merging slots that overlap

Each slot is a start and an end. Sort by the start. Now walk through, keeping a list of merged slots. For each new slot, there are only two possibilities. Either it starts before the last merged slot ends, so stretch that one. Or it starts later, so begin a new one.

```python
def merge(slots):
    merged = []
    for start, end in sorted(slots):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged

slots = [(9, 11), (14, 16), (10, 12), (12, 13), (15, 15.5)]
print(merge(slots))
```

```text
[[9, 13], [14, 16]]
```

Two details deserve care. The `max` handles a slot that sits inside another, such as a quarter past to half past inside a two-hour one. Without it, the longer slot would be cut short. And the comparison uses "less than or equal", so slots that only touch are joined. Whether touching counts as overlapping is a business question. Ask it.

<div class="st-eg" markdown="1">

Three slots: one to four, two to three, and six to seven. Start with one to four. Two is before four, so the second overlaps, and four is still the later end. Six is after four, so begin again. The answer is one to four, and six to seven.

```python
print(merge([(1, 4), (2, 3), (6, 7)]))
```

```text
[[1, 4], [6, 7]]
```

</div>

## The busiest moment

How many vans do we need, if each slot needs one? Forget the slots, and think about events. At each start, one more van is out. At each end, one comes back. Put all the events in time order, and keep a running count. The highest count is the answer.

<div class="st-eg" markdown="1">

Stand at the door of a café with a clicker. Click up when somebody walks in, and down when somebody leaves. Up, up, down, up, up. The count goes one, two, one, two, three. The most chairs you needed was three, and you never had to know who sat where.

</div>

```python
def vans_needed(slots):
    events = []
    for start, end in slots:
        events.append((start, 1))
        events.append((end, -1))
    out = most = 0
    for _, change in sorted(events):
        out += change
        most = max(most, out)
    return most

print(vans_needed(slots))
print(vans_needed([(9, 10), (10, 11)]))
```

```text
2
1
```

The second line shows a lovely side effect. When one slot ends just as another starts, the events tie on time. Minus one sorts before plus one, so the van returns before it leaves again, and one van is enough. If you need a gap between jobs, that tie is the line to change.

## When not to sort

If you only want the largest, use `max`. It looks at each item once. If you want the top few out of many, a heap is better. And if the data keeps arriving, sorting again each time is wasteful.

Sorting also loses the original order. If you need it afterwards, sort the positions, or carry each position along in a tuple.

## Explain it in your own words

<details class="fm-q"><summary>How do you sort by city, and then by weight with the heaviest first?</summary><div><p>Use a tuple as the key: the city, then minus the weight.</p></div></details>
<details class="fm-q"><summary>What does “stable” mean?</summary><div><p>Items that compare as equal keep the order they had before. That lets you sort by one thing after another.</p></div></details>
<details class="fm-q"><summary>Why does merging need the slots sorted by start?</summary><div><p>Then a new slot can only overlap the last merged one. Everything earlier has already ended, so one comparison is enough.</p></div></details>
