---
title: "Python Asyncio: How Can One Thread Do a Hundred Things at Once?"
subtitle: "Waiting well, the famous lock, and a hundred requests with only ten in flight."
date: 2026-12-24
minutes: 6
series: python-one-question-at-a-time
tags: ["Python"]
description: "When to use asyncio, threads or processes, what the GIL does today, and how to send 100 requests with a limit of 10 so that one failure doesn’t stop the rest."
full_text: true
hook: >-
  One waiter can serve ten tables. Not because they're ten times faster than you, but because nobody eats while the waiter watches. They take an order, hand it to the kitchen, and go to the next table. Most programs stand at the first table until the food comes.
questions:
  - "What’s the difference between waiting and working?"
  - "What does Python’s famous lock stop, and what doesn’t it stop?"
  - "How do you keep a hundred requests from arriving all at once?"
burning: "What breaks the spell and freezes everyone?"
plot: >-
  A hundred parcels need a tracking update from an outside service. One at a time would be slow, and all at once would be rude. We'll send them with ten in flight, let some fail, and still get every answer.
climax: >-
  **One line that refuses to let go.** In asyncio, tasks take turns only when they reach an await. An ordinary sleep, a slow calculation or a plain web request inside an async function holds the only thread, and every other task stands still. Await it, or move it to a thread.
---

## Waiting or working?

Before choosing a tool, ask what your program spends its time on. If it's waiting for networks, disks and databases, the processor is idle, and one thread can look after many waits. If it's calculating, the processor is busy, and you need more processors.

<div class="st-eg" markdown="1">

Boiling an egg is waiting. Chopping onions is working. One cook can watch five pans, because pans don't need hands. The same cook can't chop five onions at once. For that, you need more cooks. Pans are asyncio or threads. Onions are processes.

</div>

- **Lots of waiting, and libraries that support it:** asyncio.
- **Some waiting, with ordinary libraries:** threads.
- **Heavy calculation:** separate processes, or a library that does the sums outside Python.

## The famous lock

Standard Python has a global interpreter lock, the GIL. Only one thread runs Python code at any moment. Threads still help with waiting, because a thread lets go of the lock while it waits. They don't make calculations faster.

This is changing. Since version 3.13 there's a separate build of Python without the lock, called free-threaded Python. In [the documentation for version 3.15](https://docs.python.org/3/howto/free-threading-python.html), the ordinary build still has the lock, and some outside packages aren't ready to live without it. So the advice above still holds for most programs.

The lock doesn't make your code safe either. "Read the total, add one, write it back" is several steps, and another thread can slip in between them. Shared data that changes needs a lock of its own.

<div class="st-eg" markdown="1">

The total says ten. Two threads both read ten. Each adds one, and each writes eleven. Two parcels were counted, and the total grew by one. It's like two people editing the same shared note, and the second one saving over the first.

</div>

## Two words: async and await

A function marked `async` doesn't run when you call it. It gives you a coroutine, which is a plan that's ready to run. The word `await` means: this will take a while, so let somebody else have a turn until it's done.

<div class="st-eg" markdown="1">

Writing a recipe down doesn't cook dinner. Calling an async function gives you the recipe. Awaiting it does the cooking.

```python
import asyncio

async def dinner():
    return "dinner is ready"

plan = dinner()
print(type(plan).__name__)
print(asyncio.run(plan))
```

```text
coroutine
dinner is ready
```

</div>

Awaiting three things one after the other is still one at a time. To overlap them, you start them together.

```python
import asyncio
import time

async def track(code, seconds=0.1):
    await asyncio.sleep(seconds)
    return f"{code} on its way"

async def one_by_one():
    return [await track(c) for c in ("PX-1", "PX-2", "PX-3")]

async def together():
    return await asyncio.gather(*(track(c) for c in ("PX-1", "PX-2", "PX-3")))

for plan in (one_by_one, together):
    start = time.perf_counter()
    answers = asyncio.run(plan())
    print(plan.__name__, len(answers), f"about {time.perf_counter() - start:.1f}s")
```

```text
one_by_one 3 about 0.3s
together 3 about 0.1s
```

The same work took a third of the time, on one thread.

## A hundred requests, ten at a time

Starting a hundred requests at once might overwhelm the other side, or break its rules. A semaphore is a bowl with ten tokens in it. Each task takes a token before it starts and puts it back afterwards. When the bowl is empty, the next task waits.

<div class="st-eg" markdown="1">

A shop has ten baskets by the door. A hundred customers arrive. Ten take a basket and go in, and the rest wait. Each time somebody leaves and puts a basket back, the next person goes in. Nobody counts the customers. The baskets do the counting.

</div>

We also want one failure to stay one failure. So each task catches its own error, and returns it as part of the answer. A time limit makes sure that no single request can hold a token for ever.

```python
busy = most_busy = 0

async def call_service(n):
    global busy, most_busy
    busy += 1
    most_busy = max(most_busy, busy)
    try:
        await asyncio.sleep(0.01 if n != 50 else 5)
        if n % 25 == 7:
            raise ConnectionError("service hung up")
        return "delivered"
    finally:
        busy -= 1

async def fetch(n, bowl):
    async with bowl:
        try:
            async with asyncio.timeout(0.3):
                return n, await call_service(n), None
        except (ConnectionError, TimeoutError) as e:
            return n, None, type(e).__name__

async def main():
    bowl = asyncio.Semaphore(10)
    return await asyncio.gather(*(fetch(n, bowl) for n in range(100)))

results = asyncio.run(main())
failed = [(n, why) for n, _, why in results if why]
print(len(results), "answers, never more than", most_busy, "at once")
print(failed)
```

```text
100 answers, never more than 10 at once
[(7, 'ConnectionError'), (32, 'ConnectionError'), (50, 'TimeoutError'), (57, 'ConnectionError'), (82, 'ConnectionError')]
```

Ninety-five answers arrived, five failed, and we know which five and why. `gather` also returns the results in the order you asked, not the order in which they finished.

If you'd rather have one failure cancel all the others, `TaskGroup` does that. Use it when the results are only useful together.

## Explain it in your own words

<details class="fm-q"><summary>Why don’t threads speed up a heavy calculation in ordinary Python?</summary><div><p>The global lock lets only one thread run Python code at a time. Threads help with waiting. For calculation, use processes, or a library that works outside the lock.</p></div></details>
<details class="fm-q"><summary>What does the semaphore protect?</summary><div><p>The service you’re calling, and your own connections. It limits how many tasks are in the middle of a request at the same moment.</p></div></details>
<details class="fm-q"><summary>Why did one failure not stop the rest?</summary><div><p>Each task caught its own error and returned it as data, so <code>gather</code> never saw an exception.</p></div></details>
