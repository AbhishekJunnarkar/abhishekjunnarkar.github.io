---
title: "Python Functions: Why Does an Empty List Remember Yesterday?"
subtitle: "Arguments, defaults, scope and closures, and the famous trap in the middle."
date: 2026-12-24
minutes: 6
series: python-one-question-at-a-time
tags: ["Python"]
description: "Positional and keyword arguments, star arguments, the mutable default trap, how Python looks up names, and what a closure keeps."
full_text: true
hook: >-
  The function is four lines long. It takes a parcel and an optional list, adds the parcel, and returns the list. On Monday it works. On Tuesday, with a brand new call and no list passed in, Monday's parcel is still there. The function remembered.
questions:
  - "When does Python create a default value?"
  - "Where does Python look when it meets a name?"
  - "What does a function keep after it has finished?"
burning: "What makes a function easy to trust?"
plot: >-
  We'll repair that four-line function, and learn on the way how arguments travel, where names are looked up, and how a function can carry a little luggage from the place where it was born.
climax: >-
  **Everything it needs comes in through the arguments, and everything it does leaves through the return.** If a function reads nothing hidden and changes nothing behind your back, you can understand it alone, test it alone and move it anywhere.
---

## The function that remembers

Python creates a default value once, at the moment it reads the `def` line. It doesn't create it again for each call. If the default is a list, every call that doesn't bring its own list shares that one.

<div class="st-eg" markdown="1">

Imagine an office with one notepad on the counter, for visitors who didn't bring their own. The first visitor writes on it. The second finds the first one's notes. The default list is that notepad. Bringing your own list means bringing your own paper.

</div>

```python
def load(parcel, van=[]):
    van.append(parcel)
    return van

print(load("PX-1"))
print(load("PX-2"))
```

```text
['PX-1']
['PX-1', 'PX-2']
```

The repair is a small ritual worth memorising. Use `None` as the default, and make the list inside.

```python
def load(parcel, van=None):
    if van is None:
        van = []
    van.append(parcel)
    return van

print(load("PX-1"), load("PX-2"))
```

```text
['PX-1'] ['PX-2']
```

The rule reaches further than lists. A default of "the time now" is also worked out once, when the program starts, and then never moves.

## How arguments travel

You can pass arguments by position or by name. Names are kinder to the reader. A call that says `express=True` explains itself, and a call that just says `True` doesn't.

A lone star in the definition forces the caller to use names for everything after it. It's a cheap way to make a call readable for ever.

```python
def price(kg, *, express=False, discount=0):
    total = 50 + kg * 12
    if express:
        total *= 1.5
    return total - discount

print(price(3, express=True, discount=9))
```

```text
120.0
```

A star can also gather. One star collects any extra positional arguments into a tuple. Two stars collect any extra named ones into a dictionary. You'll meet both when one function wraps another and has to pass everything along.

<div class="st-eg" markdown="1">

Pass three weights, and one name with a value. The star packs the weights into a tuple. The double star packs the name into a dictionary.

```python
def pack(*weights, **labels):
    return weights, labels

print(pack(2, 5, 9, city="Pune"))
```

```text
((2, 5, 9), {'city': 'Pune'})
```

</div>

```python
def log_call(name, *args, **kwargs):
    return f"{name} got {args} and {kwargs}"

print(log_call("price", 3, express=True))
```

```text
price got (3,) and {'express': True}
```

## Where Python looks for a name

When Python meets a name, it searches outwards: first inside the function, then in any function around it, then in the file, and finally among the built-in names. People shorten this to L, E, G, B: local, enclosing, global, built-in.

<div class="st-eg" markdown="1">

You've lost your keys. You check your pockets, then the room, then the house, and at last you ask the neighbour. You stop at the first set you find. Python does the same with a name, from the function outwards.

```python
city = "Pune"

def where():
    city = "Surat"
    return city

print(where(), city)
```

```text
Surat Pune
```

</div>

There's a catch. If you assign to a name anywhere inside a function, Python treats that name as local throughout the function. So reading a file-level counter and then adding to it fails, with an error saying the local variable has no value yet.

```python
count = 0

def scan():
    count += 1

try:
    scan()
except UnboundLocalError as e:
    print("failed:", type(e).__name__)
```

```text
failed: UnboundLocalError
```

You could declare the name `global`. It's usually better to pass the value in and return the new one.

## Functions that carry luggage

A function is a value like any other. You can store it, pass it and return it. When a function is made inside another, it keeps hold of the names it uses from there, even after the outer one has finished. That's called a closure.

```python
def fuel_surcharge(percent):
    def apply(amount):
        return round(amount * (1 + percent / 100), 2)
    return apply

monsoon = fuel_surcharge(8)
print(monsoon(500))
```

```text
540.0
```

The outer function finished long ago, yet `monsoon` still knows its eight per cent. This small idea is what makes decorators possible.

<div class="st-eg" markdown="1">

Make two of them: eight per cent for the monsoon and three for the summer. Each keeps its own number, like two travellers who packed separate bags. On five hundred rupees, one says five hundred and forty, and the other says five hundred and fifteen.

```python
summer = fuel_surcharge(3)
print(monsoon(500), summer(500))
```

```text
540.0 515.0
```

</div>

Closures have a trap of their own. They remember the name, not the value it had at the time. If you build functions in a loop, they all see the last value.

```python
wrong = [lambda: n for n in range(3)]
right = [lambda n=n: n for n in range(3)]
print([f() for f in wrong], [f() for f in right])
```

```text
[2, 2, 2] [0, 1, 2]
```

This time the once-only default works in our favour. It captures the value at that moment.

## Explain it in your own words

<details class="fm-q"><summary>Why did the van remember Monday’s parcel?</summary><div><p>The default list is made once, when the function is defined. Every call without its own list shares that same one.</p></div></details>
<details class="fm-q"><summary>What does a lone star in the argument list do?</summary><div><p>Everything after it must be passed by name. It stops callers from writing an unexplained <code>True</code>.</p></div></details>
<details class="fm-q"><summary>What is a closure?</summary><div><p>A function together with the outer names it still uses. It keeps them alive after the function that made it has returned.</p></div></details>
