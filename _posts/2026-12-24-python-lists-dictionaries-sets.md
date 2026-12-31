---
title: "Python Lists, Dictionaries and Sets: Which One Makes a Slow Program Fast?"
subtitle: "Four containers, what each is quick at, and how to group, count and rank with them."
date: 2026-12-24
minutes: 6
series: python-one-question-at-a-time
tags: ["Python"]
description: "When to use a list, tuple, dictionary or set, why lookups in a dictionary are so quick, and how to remove duplicates, group records and find a top five."
full_text: true
hook: >-
  Two programs check the same ten thousand parcel codes against the same list of ten thousand. One keeps you waiting. The other is done before you lift your finger. The difference between them is one word.
questions:
  - "Why is a set so much quicker at saying yes or no?"
  - "How do you group, count and rank records without writing much code?"
  - "When should you use a tuple?"
burning: "How do you pick the right container in five seconds?"
plot: >-
  We'll time that race, look at why it ends the way it does, and then use the winner for the three jobs that turn up everywhere: removing duplicates, grouping records and finding the top few.
climax: >-
  **Ask what you'll do with it most.** Keep things in order: a list. Look something up by name: a dictionary. Ask "have I seen this?": a set. Hold a few facts that belong together and never change: a tuple.
---

## The race

A list is a row of pigeonholes. To find out whether a code is in it, Python starts at the first hole and looks in each one until it finds a match. If the code isn't there, it looks in all of them.

A set works differently. It turns the code into a number, called a hash, and the number says roughly which hole to look in. So it goes almost straight there. It doesn't matter much whether the set holds ten codes or ten million.

<div class="st-eg" markdown="1">

Think of a hotel. With a list, you knock on every door until you find Meera. With a set, you ask at reception, and they send you straight to her room. A bigger hotel means more doors to knock on, but reception still answers in the same moment.

</div>

```python
import time

known = [f"PX-{n}" for n in range(10_000)]
arriving = [f"PX-{n}" for n in range(5_000, 15_000)]

def seconds(container):
    start = time.perf_counter()
    found = sum(code in container for code in arriving)
    return found, time.perf_counter() - start

found_list, slow = seconds(known)
found_set, fast = seconds(set(known))
print(found_list, found_set)
print("set at least 50 times faster:", slow / fast > 50)
```

```text
5000 5000
set at least 50 times faster: True
```

People describe this with a little notation. Looking through a list is "order n": twice the list, twice the work. Looking in a set or dictionary is "order one" on average: the size hardly matters. That's the most useful pair of facts in everyday programming.

## The price of the trick

For a hash to work, the value mustn't change after you store it. If it did, Python would look in the wrong hole. That's why text, numbers and tuples can be dictionary keys, and lists can't.

It's also the best reason to use a tuple. A city and a date together make a fine key, as a tuple. As a list, Python refuses.

<div class="st-eg" markdown="1">

We want the number of parcels for Pune on Monday. The city alone isn't enough, and neither is the day. Together, as a tuple, they make one key.

```python
booked = {("Pune", "Monday"): 14, ("Pune", "Tuesday"): 9}
print(booked["Pune", "Tuesday"])
```

```text
9
```

</div>

A set doesn't keep your items in order either. A dictionary does: it remembers the order in which you added the keys.

## Job one: remove duplicates, keep the order

Turning a list into a set removes duplicates but forgets the order. A dictionary's keys are unique and stay in order, so one short line does both.

```python
scans = ["PX-7", "PX-2", "PX-7", "PX-9", "PX-2"]
print(list(dict.fromkeys(scans)))
```

```text
['PX-7', 'PX-2', 'PX-9']
```

## Job two: group records

Grouping means one list per key. The awkward part is the first time a key appears, because its list doesn't exist yet. `defaultdict` creates it for you.

```python
from collections import Counter, defaultdict

deliveries = [("Pune", 120), ("Surat", 80), ("Pune", 45), ("Delhi", 300), ("Surat", 60)]

by_city = defaultdict(list)
for city, amount in deliveries:
    by_city[city].append(amount)

print(dict(by_city))
print({city: sum(amounts) for city, amounts in by_city.items()})
```

```text
{'Pune': [120, 45], 'Surat': [80, 60], 'Delhi': [300]}
{'Pune': 165, 'Surat': 140, 'Delhi': 300}
```

If you'd rather use an ordinary dictionary, `get` returns a fallback when the key is missing, and doesn't raise an error. Square brackets raise a `KeyError`. Use brackets when the key must be there, and `get` when it might not be.

<div class="st-eg" markdown="1">

Ask for the phone number of a customer who never gave one. Square brackets stop the program. `get` calmly says "none", or whatever you told it to say.

```python
phones = {"Meera": "555-0100"}
print(phones.get("Ravi", "no phone"))
```

```text
no phone
```

</div>

## Job three: count and rank

Counting is so common that Python has a dictionary built for it. `Counter` counts anything you give it, and `most_common` ranks the result.

```python
cities = Counter(city for city, _ in deliveries)
print(cities.most_common(2))

top = sorted(deliveries, key=lambda d: d[1], reverse=True)[:2]
print(top)
```

```text
[('Pune', 2), ('Surat', 2)]
[('Delhi', 300), ('Pune', 120)]
```

The `key` in `sorted` is a small function that says what to compare. Here it picks the amount out of each pair. `sorted` gives you a new list. The `sort` method rearranges the list you have and returns `None`, which is why saving its result is such a common mistake.

<div class="st-eg" markdown="1">

You keep the result of `sort`, expecting a list, and you get nothing. A quick way to remember it: `sorted` hands you a new list, while `sort` tidies your own drawer and hands you nothing.

```python
drawer = [3, 1, 2]
print(drawer.sort(), drawer)
```

```text
None [1, 2, 3]
```

</div>

## Two slow habits to drop

Taking items off the front of a list is slow, because everything else has to shuffle along. If you need a queue, use `deque` from the collections module.

And checking "is it in the list?" inside a loop multiplies the two sizes together. Make the set once, before the loop, and check against that.

## Explain it in your own words

<details class="fm-q"><summary>Why can’t a list be a dictionary key?</summary><div><p>Its contents can change, so its hash could change, and Python would no longer find it. A tuple of fixed values works.</p></div></details>
<details class="fm-q"><summary>What’s the difference between square brackets and <code>get</code> on a dictionary?</summary><div><p>Brackets raise a <code>KeyError</code> when the key is missing. <code>get</code> returns <code>None</code>, or a fallback you choose.</p></div></details>
<details class="fm-q"><summary>When would a list still beat a set?</summary><div><p>When order or duplicates matter, when you need the item at a position, or when you only ever walk through everything once.</p></div></details>
