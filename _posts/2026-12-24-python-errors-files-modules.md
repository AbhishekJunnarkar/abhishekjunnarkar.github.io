---
title: "Python Exceptions: Why Is the Quietest Error the Most Expensive One?"
subtitle: "Errors, files, JSON with holes in it, and splitting code into modules."
date: 2026-12-24
minutes: 7
series: python-one-question-at-a-time
tags: ["Python"]
description: "How to catch the right exception, clean up with a with block, read untrusted JSON safely, and organise code into modules and packages."
full_text: true
hook: >-
  The nightly import finished without a single error. That was the problem. Somewhere in four thousand records was a line that said except, pass, and every time something went wrong, the program had shrugged and carried on.
questions:
  - "What should an error message say?"
  - "How do you read JSON from someone you don’t control?"
  - "What turns a file of code into something you can reuse?"
burning: "Where is the right place to catch an error?"
plot: >-
  We'll read a small file of parcel records with holes in it. Some gaps are fine and some aren't, and the skill is in telling them apart loudly. Then we'll tidy the code into modules, so that the next program can use it.
climax: >-
  **Where somebody can do something about it.** Low down, the code knows what went wrong but not what to do. Higher up, it can retry, skip the record, tell a person or stop. Until you reach that place, let the error travel.
---

## Four words

Python's error handling has four parts, and each has one job. `try` holds the line that might fail. `except` holds what to do if it does. `else` runs if nothing failed. `finally` runs whatever happened, and it's for cleaning up.

<div class="st-eg" markdown="1">

Think of baking bread. You try to bake it. Except, if it burns, you order a pizza. Else, if it didn't burn, you slice it. Finally, whatever happened, you turn off the oven.

```python
def bake(minutes):
    try:
        if minutes > 60:
            raise ValueError("burnt")
    except ValueError:
        print("order a pizza")
    else:
        print("slice the bread")
    finally:
        print("oven off")

bake(40)
bake(90)
```

```text
slice the bread
oven off
order a pizza
oven off
```

</div>

Keep the `try` small. If ten lines sit inside it, you can't tell which one failed. And name the error you expect. A bare `except` also catches your own typing mistakes, and even the keyboard shortcut you use to stop the program.

```python
def to_kg(text):
    try:
        kg = float(text)
    except ValueError as e:
        raise ValueError(f"Weight must be a number, got {text!r}") from e
    if kg <= 0:
        raise ValueError(f"Weight must be more than zero, got {kg}")
    return kg

for text in ("2.5", "heavy", "-1"):
    try:
        print(to_kg(text))
    except ValueError as e:
        print("Problem:", e)
```

```text
2.5
Problem: Weight must be a number, got 'heavy'
Problem: Weight must be more than zero, got -1.0
```

A good message says what was expected and what arrived. The words `raise … from e` keep the original error attached, so whoever investigates sees both.

## Clean up without remembering to

A file that's opened must be closed, even if something fails halfway. The `with` statement does that for you. It works for anything with a beginning and an end: files, locks, database connections.

<div class="st-eg" markdown="1">

A hotel door that locks itself behind you is a `with` statement. You can walk out calmly, or run out because the fire alarm rang. Either way, the door is locked.

</div>

You can make your own. Everything before the `yield` is the set-up. Everything after it is the tidy-up, and the `finally` makes sure that it runs.

```python
from contextlib import contextmanager

@contextmanager
def step(name):
    print("start", name)
    try:
        yield
    finally:
        print("end", name)

try:
    with step("import"):
        raise RuntimeError("disk full")
except RuntimeError as e:
    print("caught:", e)
```

```text
start import
end import
caught: disk full
```

The tidy-up ran before the error went on its way.

## JSON with holes in it

JSON from another system has missing fields, empty fields and the wrong types. First decide what each gap means. If a parcel has no code, the record is useless, so refuse it. If it has no landmark, carry on without one.

```python
import json

raw = """[
  {"code": "PX-1", "to": {"city": "Pune", "landmark": "Clock tower"}, "kg": "2.5"},
  {"code": "PX-2", "to": null, "kg": "1"},
  {"to": {"city": "Surat"}, "kg": "3"},
  {"code": "PX-4", "to": {"city": "Delhi"}, "kg": "heavy"}
]"""

def read_parcel(record):
    if "code" not in record:
        raise ValueError("no code")
    address = record.get("to") or {}
    if not address.get("city"):
        raise ValueError(f"{record['code']}: no city")
    return {"code": record["code"], "city": address["city"],
            "landmark": address.get("landmark", "none given"), "kg": to_kg(record.get("kg"))}

good, bad = [], []
for place, record in enumerate(json.loads(raw), start=1):
    try:
        good.append(read_parcel(record))
    except ValueError as e:
        bad.append(f"record {place}: {e}")

print(good)
print(*bad, sep="\n")
```

```text
[{'code': 'PX-1', 'city': 'Pune', 'landmark': 'Clock tower', 'kg': 2.5}]
record 2: PX-2: no city
record 3: no code
record 4: Weight must be a number, got 'heavy'
```

Look at the line with `or`. A plain `get` with a fallback handles a missing address. It doesn't handle an address that's present but null, because the key exists. The `or` covers both.

<div class="st-eg" markdown="1">

There are two kinds of missing. The form has no address box at all, or the box is there and somebody left it empty. The fallback in `get` only covers the first kind.

```python
no_box = {}
empty_box = {"to": None}
print(no_box.get("to", {}), empty_box.get("to", {}))
print(empty_box.get("to") or {})
```

```text
{} None
{}
```

</div>

One bad record didn't stop the others, and none of them vanished. That's the difference between tolerant and silent.

There's a hole left in our own code, though. If the weight is missing altogether, `float` is given `None` and raises a `TypeError`, not a `ValueError`. The import would stop. Would you catch it, or check for it first? I'd check first, because a missing weight deserves its own message.

## From one file to many

A module is just a Python file. A package is a folder of them, usually with a file called `__init__.py` inside. Importing a module runs it once, from top to bottom, and remembers the result.

That's why you'll see a strange line at the end of many files: if name equals main. The code under it runs only when you start the file directly, not when someone imports it.

```python
def main():
    print("importing parcels")

if __name__ == "__main__":
    main()
```

Outside packages are installed with `pip`. Give every project its own virtual environment, so that one project's versions can't break another's. Then write the versions down in a file, so that a colleague gets the same set.

## Explain it in your own words

<details class="fm-q"><summary>Why is <code>except: pass</code> dangerous?</summary><div><p>It hides every kind of failure, including your own bugs. The program looks healthy while the data goes missing.</p></div></details>
<details class="fm-q"><summary>What does <code>with</code> guarantee?</summary><div><p>That the tidy-up happens when the block ends, whether it ended normally, returned early or failed.</p></div></details>
<details class="fm-q"><summary>Why isn’t a plain <code>get</code> with a fallback enough for a missing address?</summary><div><p>The fallback is used only when the key is missing. If the key is there and holds null, you get <code>None</code> back. Adding <code>or</code>, with an empty dictionary after it, covers both.</p></div></details>
