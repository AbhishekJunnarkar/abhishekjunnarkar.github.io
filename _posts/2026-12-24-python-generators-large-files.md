---
title: "Python Generators: How Do You Read a File Bigger Than Your Memory?"
subtitle: "Iterators, yield and the quiet art of doing one thing at a time."
date: 2026-12-24
minutes: 6
series: python-one-question-at-a-time
tags: ["Python"]
description: "How iteration really works, what yield does, and how to count errors by type and hour in a log file of any size while holding one line in memory."
full_text: true
hook: >-
  The log file is forty gigabytes. The laptop has sixteen. Someone wants to know which hour had the most errors, and they'd like to know before lunch. The program that answers them holds one line at a time.
questions:
  - "What really happens when you loop over something?"
  - "What does yield do that return doesn’t?"
  - "How do you join small steps without storing anything in between?"
burning: "What do you give up in return for all that saving?"
plot: >-
  We'll use a tiny log so that you can see every line, but the code wouldn't change for forty gigabytes. That's the point of it.
climax: >-
  **You give up the second look.** A generator goes forward once and is then empty, with no length, no going back and no error when you try again. If you need to walk the data twice, make the generator again, or decide that a list is worth its memory.
---

## What a loop really does

When you loop over something, Python has a short conversation with it. First it asks for an iterator, which is like a bookmark. Then it keeps saying "next, please" until the bookmark says there's nothing left. A list, a file, a dictionary and a range all understand that conversation.

You can hold the conversation yourself.

<div class="st-eg" markdown="1">

A ticket machine at a clinic works this way. You press the button and get number one. Press again, number two. The machine doesn't print the whole day's tickets in the morning. It only remembers which number comes next.

</div>

```python
bookmark = iter(["PX-1", "PX-2"])
print(next(bookmark), next(bookmark))
print(next(bookmark, "nothing left"))
```

```text
PX-1 PX-2
nothing left
```

Nothing in this conversation says that the items must already exist. They only have to turn up when asked for. That's the door generators walk through.

## Yield is a pause button

A function with `return` gives one answer and is finished. A function with `yield` gives an answer and pauses. Its place and its names are kept exactly as they were. When the next item is asked for, it carries on from the line after the yield.

```python
def scan(codes):
    print("scanner on")
    for code in codes:
        yield code
    print("scanner off")

belt = scan(["PX-1", "PX-2"])
print("nothing has run yet")
print(next(belt))
```

```text
nothing has run yet
scanner on
PX-1
```

Calling the function didn't run it. It ran only when the first item was wanted. This is called being lazy, and here it's a compliment.

<div class="st-eg" markdown="1">

Here are three waiting numbers, one press at a time. Notice that the function remembers where it was between two presses.

```python
def tickets():
    n = 1
    while True:
        yield n
        n += 1

machine = tickets()
print(next(machine), next(machine), next(machine))
```

```text
1 2 3
```

It says "while true", and yet it never runs away. It moves only when somebody presses.

</div>

## Counting errors without holding the file

A file in Python is already an iterator over its lines. So we can build a small assembly line. One step reads lines. The next turns each line into its parts, and skips anything that doesn't fit. The last one counts.

Each step takes one item, passes it on, and forgets it. Only the counts stay in memory.

<div class="st-eg" markdown="1">

Three people wash dishes in a row. One washes, one dries, one puts away. Nobody waits for the whole pile to be washed first. There's never more than one plate in each pair of hands, whether the pile holds ten plates or ten thousand.

</div>

```python
import io
from collections import Counter

log = io.StringIO("""\
2026-12-24T09:14:02 ERROR timeout payment service
2026-12-24T09:20:41 INFO started van 12
2026-12-24T09:48:10 ERROR address missing city
half a line
2026-12-24T10:02:55 ERROR timeout map service
2026-12-24T10:03:01 ERROR timeout map service
""")

def errors(lines):
    for line in lines:
        parts = line.split(maxsplit=3)
        if len(parts) == 4 and parts[1] == "ERROR":
            yield parts[0][11:13], parts[2]

counts = Counter(errors(log))
for (hour, kind), n in sorted(counts.items()):
    print(f"{hour}:00  {kind:8} {n}")
```

```text
09:00  address  1
09:00  timeout  1
10:00  timeout  2
```

For a real file, open it in a `with` statement and pass that to the same function. Nothing else changes. The key of each count is a tuple, the hour and the kind of error together, so one counter answers both questions.

The half line was dropped without a word. In a real import I'd count those too and report the number, because a file that's half rubbish should worry somebody.

## The short form

There's a one-line version, called a generator expression. It looks like a list comprehension in round brackets. Use it when you're feeding a function that eats items one at a time, such as `sum`, `max` or `any`.

```python
import sys

as_list = [n * n for n in range(100_000)]
as_generator = (n * n for n in range(100_000))

print(sum(as_list) == sum(as_generator))
print(sys.getsizeof(as_list) > 1000 * sys.getsizeof(as_generator))
```

```text
True
True
```

The same answer, with less than a thousandth of the memory for the container.

## Batches

Databases and web services prefer a hundred records at a time to one at a time. The itertools module has `batched` for that, from Python 3.12 onwards. It's lazy too, so it fits on the same assembly line.

<div class="st-eg" markdown="1">

You have two hundred and fifty eggs, and each box holds a hundred. You fill two boxes, and the third holds fifty. The last batch is allowed to be short, and your code should expect it.

</div>

```python
from itertools import batched, islice

print(list(batched(["a", "b", "c", "d", "e"], 2)))
print(list(islice((n for n in range(10**12)), 3)))
```

```text
[('a', 'b'), ('c', 'd'), ('e',)]
[0, 1, 2]
```

The last line takes three items from a trillion, and returns at once. Nobody made the trillion.

## Explain it in your own words

<details class="fm-q"><summary>What’s the difference between <code>yield</code> and <code>return</code>?</summary><div><p><code>return</code> ends the function. <code>yield</code> hands over one value and pauses, keeping everything in place until the next value is wanted.</p></div></details>
<details class="fm-q"><summary>Why does the log counter use so little memory?</summary><div><p>Each line is read, split, counted and forgotten. Only the counter grows, and it grows with the number of different hours and error kinds, not with the size of the file.</p></div></details>
<details class="fm-q"><summary>When is a list the better choice?</summary><div><p>When you need the length, a particular position, sorting, or more than one pass, and the data fits comfortably in memory.</p></div></details>
