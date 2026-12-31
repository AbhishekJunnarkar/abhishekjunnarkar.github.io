---
title: "Python Deque and Linked Lists: What Is a List Really Doing Behind Your Back?"
subtitle: "Stacks, queues, chains of nodes, and a cache that forgets politely."
date: 2026-12-24
minutes: 8
series: python-one-question-at-a-time
tags: ["Python", "Algorithms"]
description: "Why taking from the front of a list is slow, how linked lists work and how to reverse one, and how to build a small LRU cache in Python."
full_text: true
hook: >-
  There's a queue of a hundred thousand parcels. You take the first one, and ninety-nine thousand nine hundred and ninety-nine others stand up and shuffle one place forward. Then you take the next. You wrote one short line of code. The list did all that walking.
questions:
  - "What’s a list quick at, and what does it secretly dread?"
  - "How does a chain of nodes avoid the shuffle?"
  - "How does a cache decide what to forget?"
burning: "If a linked list is so good at changes, why does almost nobody use one directly?"
plot: >-
  We'll look inside three ways of keeping things in a line. Then we'll put two of them together, to build something you use every day without seeing it, a cache that remembers only what was used recently.
climax: >-
  **Because finding your place costs more than changing it.** A chain can swap a link in one step, but it has to walk there first, and its nodes are scattered around memory. It shines when something else already holds the place for you. That's why its best work is done hidden, inside a deque or a cache.
---

## A row of numbered seats

A Python list is a row of seats, side by side. Seat number five hundred is as easy to find as seat number one. Adding at the end is quick, because the list keeps some spare seats there. When it runs out, it moves to a longer row, which is slow once and then quick again for a long time.

The front is another story. Remove the first item, and everyone moves up. Insert one at the front, and everyone moves down. That's order n, each time.

So a list makes a fine stack, where the last one in is the first one out. It makes a poor queue, where the first one in is the first one out. For a queue, use `deque`, which is quick at both ends.

<div class="st-eg" markdown="1">

Plates in a cupboard are a stack: you take the one you put there last. People at a bus stop are a queue: the first to arrive gets on first. Same three names, two different answers.

```python
line = ["Asha", "Ravi", "Meera"]
print("stack gives", line[-1], "and queue gives", line[0])
```

```text
stack gives Meera and queue gives Asha
```

</div>

```python
import time
from collections import deque

def drain(line, take):
    start = time.perf_counter()
    while line:
        take(line)
    return time.perf_counter() - start

n = 100_000
slow = drain(list(range(n)), lambda line: line.pop(0))
quick = drain(deque(range(n)), lambda line: line.popleft())
print("deque at least 10 times quicker:", slow > 10 * quick)

last_five = deque(maxlen=5)
last_five.extend(range(100))
print(list(last_five))
```

```text
deque at least 10 times quicker: True
[95, 96, 97, 98, 99]
```

The `maxlen` is a small gift. The deque keeps only the latest few, and drops the oldest by itself.

A deque has a weakness in return. Reaching into the middle by number is slow. Lists are for positions, and deques are for ends.

## A chain of nodes

A linked list has no seats. Each item is a node that holds a value and knows who comes next. To insert something, you change who points at whom. Nobody shuffles. But to find the five-hundredth item, you start at the first and follow the chain.

<div class="st-eg" markdown="1">

It's a treasure hunt. Each clue tells you only where the next one is. Adding a clue in the middle is easy, because you rewrite one note. But if somebody asks for the seventh clue, you have to visit the first six.

</div>

```python
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

def show(node):
    values = []
    while node:
        values.append(node.value)
        node = node.next
    return values

stops = Node("Pune", Node("Mumbai", Node("Surat")))
print(show(stops))
```

```text
['Pune', 'Mumbai', 'Surat']
```

## Turning the chain around

Reversing a chain is a classic exercise, because it teaches you to be careful with links. Walk along and turn each arrow to point backwards. The danger is that once you turn an arrow, you've lost the way forward. So remember the next node first.

```python
def reverse(node):
    before = None
    while node:
        after = node.next
        node.next = before
        before = node
        node = after
    return before

print(show(reverse(stops)))
```

```text
['Surat', 'Mumbai', 'Pune']
```

Say the four lines aloud: remember what's next, turn the arrow, step the back foot forward, step the front foot forward. At the end, the front foot has walked off the chain, and the back foot stands on the new first node.

<div class="st-eg" markdown="1">

Do it on paper with three stops: Pune, Mumbai, Surat. After the first round, Pune points at nothing. After the second, Mumbai points at Pune. After the third, Surat points at Mumbai. Read it from Surat, and the chain has turned round.

</div>

There's another lovely trick with chains. To find out whether one loops back on itself, send two walkers, one twice as fast as the other. If there's a loop, the fast one catches the slow one. If there isn't, it reaches the end.

## A cache that forgets politely

Now the everyday example. Looking up an address is slow, so we keep recent answers in a cache. The cache has room for only so many. When it's full, something has to go. A sensible choice is whatever hasn't been used for the longest time. That's called least recently used, or LRU.

We need two things at once: to find an entry by name, and to know which is the oldest. A dictionary does the first. A chain does the second: whenever an entry is used, unhook it and move it to the fresh end. The dictionary holds the place in the chain, so nobody has to walk.

<div class="st-eg" markdown="1">

A desk has room for three books. You use one, and put it back on top of the pile. When a fourth arrives, the book at the bottom goes back to the shelf. It isn't the oldest book. It's the one you've ignored the longest.

</div>

Python's `OrderedDict` is precisely that pair.

```python
from collections import OrderedDict

class LRUCache:
    def __init__(self, room):
        self.room = room
        self.entries = OrderedDict()

    def get(self, key):
        if key not in self.entries:
            return None
        self.entries.move_to_end(key)
        return self.entries[key]

    def put(self, key, value):
        self.entries[key] = value
        self.entries.move_to_end(key)
        if len(self.entries) > self.room:
            self.entries.popitem(last=False)

cache = LRUCache(room=2)
cache.put("Pune", 411001)
cache.put("Surat", 395003)
cache.get("Pune")
cache.put("Delhi", 110001)
print(list(cache.entries), cache.get("Surat"))
```

```text
['Pune', 'Delhi'] None
```

Surat was added after Pune, but Pune was used more recently. So when Delhi needed room, Surat left.

For a function whose answer depends only on its arguments, there's a ready-made version: put `lru_cache` from functools above it. Be careful with data that goes out of date, though. An LRU cache forgets what's unused, not what's stale.

## Explain it in your own words

<details class="fm-q"><summary>Why is <code>pop(0)</code> slow on a list?</summary><div><p>Every remaining item moves one place forward. A deque takes from the front without moving anything.</p></div></details>
<details class="fm-q"><summary>What do you have to remember when reversing a chain?</summary><div><p>The next node, before you turn the arrow. Otherwise the rest of the chain is lost.</p></div></details>
<details class="fm-q"><summary>Why does an LRU cache need two structures?</summary><div><p>One finds an entry quickly by its key. The other keeps the order of use, so the oldest is always known. Together, both operations are quick.</p></div></details>
