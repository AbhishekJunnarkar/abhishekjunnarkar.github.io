---
title: "Python Loops: Why Do Fluent Programmers Rarely Count?"
subtitle: "Decisions, loops and comprehensions, without the index gymnastics."
date: 2026-12-24
minutes: 6
series: python-one-question-at-a-time
tags: ["Python"]
description: "Truthiness, the one-line if, enumerate, zip, comprehensions and the for-else nobody remembers, explained through one morning of parcels."
full_text: true
hook: >-
  You can spot someone who learned another language first by a single line of Python. It says: for i in range, len of parcels. It works. It's also the line that experienced Python programmers almost never write. What do they know?
questions:
  - "What counts as true when it isn’t True?"
  - "How do you walk through two lists together?"
  - "When does a one-line loop stop being clever?"
burning: "How do you know which kind of loop to write before you write it?"
plot: >-
  It's 7 a.m. at our invented parcel company, and a list of parcels needs sorting into vans. We'll make decisions about each one, walk the list in several ways, and find out what Python would like us to say instead of counting.
climax: >-
  **Ask whether you're going through things, or waiting for something.** Going through things is a for loop. Waiting for something to happen is a while loop. If you catch yourself counting, you're probably going through things.
---

## What counts as true

An `if` doesn't need a comparison. Python asks each value a simple question: are you empty? Zero, empty text, an empty list, an empty dictionary and `None` all count as false. Everything else counts as true.

That gives you clean checks. "If parcels" means "if there are any parcels". But it has a trap. If zero is a real answer, such as a weight or a discount, then a plain check treats it as missing. In that case, compare with `None`.

<div class="st-eg" markdown="1">

A shop offers three customers a discount: ten per cent, zero per cent, and not decided yet. A plain check sees two customers without a discount. Only a comparison with `None` sees that one of them was given a real answer, and the answer was zero.

</div>

```python
def describe(discount):
    if discount is None:
        return "not set"
    return f"{discount}%"

print(describe(0), "|", describe(None))
print("empty is", bool([]), "and a space is", bool(" "))
```

```text
0% | not set
empty is False and a space is True
```

The words `and` and `or` don't return true or false, by the way. They return one of the values. So `name or "Guest"` gives you the name if there is one, and "Guest" if there isn't.

<div class="st-eg" markdown="1">

Read `or` as "otherwise". Meera, otherwise Guest, gives Meera. Empty text, otherwise Guest, gives Guest.

```python
print("Meera" or "Guest", "" or "Guest")
```

```text
Meera Guest
```

</div>

## Ask for the thing, not its number

A Python `for` loop hands you each item. You don't need a number to fetch it. When you do want the number as well, `enumerate` gives you both. When you want to walk two lists side by side, `zip` pairs them up.

```python
parcels = ["PX-101", "PX-102", "PX-103"]
weights = [2.5, 0.4, 11.0]

for place, code in enumerate(parcels, start=1):
    print(place, code)

for code, kg in zip(parcels, weights):
    size = "large" if kg > 10 else "small"
    print(code, size)
```

```text
1 PX-101
2 PX-102
3 PX-103
PX-101 small
PX-102 small
PX-103 large
```

Notice the one-line `if`. Read it aloud and it makes sense: large, if the weight is over ten, else small. Use it to choose between two values. When there are three or more outcomes, go back to the ordinary form.

One warning about `zip`: it stops at the shorter list, and says nothing. If the lists must be the same length, pass `strict=True` and Python will complain instead.

<div class="st-eg" markdown="1">

Think of a real zip with three teeth on one side and two on the other. It closes twice, and the third tooth is left out. Nobody hears a sound.

```python
print(list(zip(["PX-1", "PX-2", "PX-3"], [2.5, 0.4])))
```

```text
[('PX-1', 2.5), ('PX-2', 0.4)]
```

</div>

## Building a list as you go

Making a new list out of an old one is so common that Python has a sentence for it, called a comprehension. You say what you want, where it comes from, and which ones to keep.

```python
heavy = [code for code, kg in zip(parcels, weights) if kg > 2]
by_code = {code: kg for code, kg in zip(parcels, weights)}

print(heavy)
print(by_code["PX-102"])
```

```text
['PX-101', 'PX-103']
0.4
```

The same idea works for dictionaries and sets. My test for whether to use one is to read it aloud in a single breath. If it needs two loops and two conditions, write the loop out. Nobody was ever thanked for a clever line that took ten minutes to read.

## Leaving early

`break` leaves the loop. `continue` skips to the next item. And a loop can have an `else`, which runs only if the loop finished without a break. It's an odd name for a useful idea: "I looked through everything and didn't find it."

```python
for code, kg in by_code.items():
    if kg > 20:
        print("needs two people:", code)
        break
else:
    print("nothing too heavy today")
```

```text
nothing too heavy today
```

For a plain yes or no, `any` and `all` are shorter still. They stop as soon as they know the answer.

<div class="st-eg" markdown="1">

Weights of two, twelve and five kilos. Is any over ten? Yes, and Python stops at the twelve without looking at the five. Are all over ten? No, and it stops at the very first one.

</div>

## The trap: changing a list while walking it

If you remove items from a list while looping over it, Python loses its place and skips some. It won't warn you.

```python
codes = ["A", "A", "B"]
for c in codes:
    if c == "A":
        codes.remove(c)
print(codes)
```

```text
['A', 'B']
```

One of the As survived. Build a new list of what you want to keep, and the problem disappears.

## Explain it in your own words

<details class="fm-q"><summary>Why can <code>if discount:</code> be a bug?</summary><div><p>Because zero counts as false. A real discount of zero is treated as if nobody had set one. Compare with <code>None</code> when zero is a valid answer.</p></div></details>
<details class="fm-q"><summary>What does the <code>else</code> on a loop mean?</summary><div><p>It runs when the loop reached the end without a <code>break</code>. It’s the “I looked everywhere and didn’t find it” branch.</p></div></details>
<details class="fm-q"><summary>Why did one A survive the removal loop?</summary><div><p>Removing the first A moved everything one place left, while the loop moved one place right. So it stepped over the second A.</p></div></details>
