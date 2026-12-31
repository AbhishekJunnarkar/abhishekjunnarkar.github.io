---
title: "Python Variables: Why Did Changing One List Change the Other?"
subtitle: "Names, values and text, and the surprise that catches almost everyone once."
date: 2026-12-24
minutes: 5
series: python-one-question-at-a-time
tags: ["Python"]
description: "What a Python variable really is, why two names can share one list, when to copy, and the handful of text tools worth knowing by heart."
full_text: true
hook: >-
  You copy Monday's delivery route so that you can plan Tuesday. You add one stop to Tuesday. Then you look at Monday, and the new stop is there too. You never touched Monday. So who did?
questions:
  - "What does the equals sign really do in Python?"
  - "Why can a list change under you when a number can’t?"
  - "Which text tools are worth knowing by heart?"
burning: "Is there one question that prevents this whole family of bugs?"
plot: >-
  The routes belong to a small parcel company, invented for this series. We'll use them to see what a name is, what a value is, and what happens when two names meet the same value.
climax: >-
  **Before you change anything, ask: am I changing the thing, or moving the name?** An equals sign moves a name. A method such as append changes the thing, and everyone who shares it will notice.
---

## A name is a label, not a box

Many of us were taught that a variable is a box with a value inside. In Python that picture misleads you. A better one is a sticky label. The value lives somewhere in memory, and the name is a label stuck on it. One value can carry several labels.

That's what happened to the routes. Writing Tuesday equals Monday didn't copy the list. It stuck a second label on the same list.

```python
monday = ["Market Road", "Station"]
tuesday = monday
tuesday.append("Hospital")

print(monday)
print(monday is tuesday)
```

```text
['Market Road', 'Station', 'Hospital']
True
```

The word `is` asks whether two names point at the very same object. The double equals sign asks a softer question: do these two look the same? Use double equals for values, and keep `is` for checking against `None`.

<div class="st-eg" markdown="1">

Two parcels weigh two kilos each. Put them on a scale and they're equal, but they're still two parcels. That's double equals saying yes, and `is` saying no.

```python
first = ["2 kg"]
second = ["2 kg"]
print(first == second, first is second)
```

```text
True False
```

</div>

## Some values can change, and some can't

Python's values fall into two families. Numbers, text, booleans and tuples are fixed once made. Lists, dictionaries and sets can be changed in place.

With a fixed value, sharing is harmless, because nobody can alter it. When you add one to a number, Python makes a new number and moves your label to it. The old one is untouched. With a changeable value, sharing matters, because a change through one label is visible through all of them.

<div class="st-eg" markdown="1">

Tell a friend that dinner is at eight, and then change your own plan to nine. Your friend still believes eight. A number works like that. Now share one shopping list on the fridge and cross off the milk. Everyone sees it gone. That's a list.

</div>

## Three ways to copy

If you want a separate list, ask for one. A slice, the `copy` method and the `list` function all do the same job: they build a new outer list. But they're shallow. The new list holds the same inner objects as the old one, so a list inside a list is still shared. When there are layers, use `deepcopy`.

```python
from copy import deepcopy

routes = [["Market Road", "Station"], ["Hospital"]]
shallow = routes.copy()
deep = deepcopy(routes)

routes[0].append("Airport")
print(shallow[0])
print(deep[0])
```

```text
['Market Road', 'Station', 'Airport']
['Market Road', 'Station']
```

The shallow copy saw the airport arrive. The deep copy didn't.

## Text: the tools you'll reach for daily

Text can't be changed in place, so every text method hands you a new piece of text. If you forget to keep the result, nothing happens. That's the most common beginner bug with text.

<div class="st-eg" markdown="1">

You ask for the city in capitals, and don't keep the answer. The city stays as it was. Keep it, and you have it.

```python
town = "pune"
town.upper()
print(town)
town = town.upper()
print(town)
```

```text
pune
PUNE
```

</div>

Four tools cover most of the work. `strip` removes stray spaces from the ends. `split` breaks text into a list. `join` puts a list back together. And an f-string drops values into a sentence, with formatting after a colon.

```python
raw = "  PX-104 , Hyderabad , 249.5 "
code, city, price = [part.strip() for part in raw.split(",")]

print(f"{code} to {city}: Rs {float(price):,.2f}")
print(" > ".join(["Pune", "Mumbai", "Surat"]))
print(code[:2], code[-3:], code[::-1])
```

```text
PX-104 to Hyderabad: Rs 249.50
Pune > Mumbai > Surat
PX 104 401-XP
```

Slicing follows one rule: the start is included and the end isn't. So the first two characters are positions zero and one. A negative number counts from the end.

<div class="st-eg" markdown="1">

Picture the gaps between the letters, not the letters. In "PUNE", gap zero is before the P and gap two is after the U. So a slice from zero to two gives "PU", and its length is simply two minus zero.

</div>

## Types don't convert themselves

Anything a person types arrives as text, even if it looks like a number. Python won't quietly turn it into one, and that's a kindness. The text "10" comes before the text "2" in order, because text is compared letter by letter.

```python
print("10" < "2", 10 < 2)
print(0.1 + 0.2 == 0.3)
```

```text
True False
False
```

The second line surprises people too. Decimal fractions are stored approximately, so never compare them exactly, and never keep money in them. Python's `Decimal` type exists for money.

## Explain it in your own words

<details class="fm-q"><summary>What does <code>b = a</code> copy when <code>a</code> is a list?</summary><div><p>Nothing. It gives the same list a second name, so a change made through either name shows up through both.</p></div></details>
<details class="fm-q"><summary>Why does <code>name.strip()</code> on a line by itself do nothing useful?</summary><div><p>Text can’t change in place. The method returns new text, and if you don’t store it, it’s thrown away.</p></div></details>
<details class="fm-q"><summary>When isn’t <code>list.copy()</code> enough?</summary><div><p>When the list contains other changeable things. The copy is shallow, so the inner lists or dictionaries are still shared. Use <code>deepcopy</code>.</p></div></details>
