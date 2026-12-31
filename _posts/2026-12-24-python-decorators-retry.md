---
title: "Python Decorators: How Do You Add Retries Without Touching the Function?"
subtitle: "Wrapping functions, and a retry with backoff that knows when to give up."
date: 2026-12-24
minutes: 7
series: python-one-question-at-a-time
tags: ["Python"]
description: "What the at sign really does, how to write a decorator with settings, and how to build a retry with exponential backoff, jitter and a limit."
full_text: true
hook: >-
  The map service fails about once in every fifty calls, and works again a second later. Twenty functions use it. You could write the same try-again loop twenty times. Or you could write it once, and put a single line above each function.
questions:
  - "What does the at sign above a function mean?"
  - "Why wait longer after each failure?"
  - "How do you test waiting without waiting?"
burning: "Which failures should you never retry?"
plot: >-
  We'll take the mystery out of decorators first, because they're only functions that take a function. Then we'll build the retry, and test it on a service that fails twice on purpose.
climax: >-
  **Never retry a failure that would fail the same way again, or one that may already have worked.** A wrong password won't improve with practice. And a payment that timed out might have gone through, so don't repeat it unless the other side can recognise the repeat.
---

## The at sign is just an assignment

A decorator is a function that takes a function and gives back another one, usually a wrapped version of the first. Writing the decorator's name with an at sign above a function means: define this function, pass it to the decorator, and keep whatever comes back under the same name.

<div class="st-eg" markdown="1">

Think of gift wrap. The present inside is the same, and you still hand over one parcel. But now something happens before it's opened. Here's one that makes any reply louder.

```python
def loud(fn):
    def wrapper(name):
        return fn(name).upper() + "!"
    return wrapper

@loud
def greet(name):
    return f"hello {name}"

print(greet("Meera"))
```

```text
HELLO MEERA!
```

</div>

```python
import functools

def announce(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        print("calling", fn.__name__)
        return fn(*args, **kwargs)
    return wrapper

@announce
def distance(a, b):
    """Kilometres between two stops."""
    return abs(a - b)

print(distance(3, 10))
print(distance.__name__)
```

```text
calling distance
7
distance
```

The wrapper accepts any arguments and passes them straight on. It must also return the result. Forgetting that `return` is the classic mistake, and every decorated function then gives back `None`.

The line with `wraps` copies the original name and description onto the wrapper. Without it, every decorated function would call itself "wrapper", and your logs would become very dull to read.

## Why wait longer each time

When a service is struggling, the worst thing its callers can do is ask again at once, all together. So a polite caller waits, and doubles the wait after each failure. That's called exponential backoff.

<div class="st-eg" markdown="1">

You ring a friend, and the line is busy. You try again after one minute, then after two, then after four. If you'd rung every second, you'd have been part of the reason that it was busy.

```python
print([1 * 2 ** n for n in range(5)])
```

```text
[1, 2, 4, 8, 16]
```

</div>

If a thousand callers failed at the same moment, they'd still come back at the same moment. So each adds a little randomness to its wait. That's called jitter. There's also a limit on the number of attempts, because a retry without a limit is just a slow way to hang.

## A decorator with settings

Our retry needs settings: how many attempts, how long the first wait is, and which errors count. That adds one more layer. The outer function takes the settings and returns the decorator, which takes the function and returns the wrapper. Three layers, each with one job.

<div class="st-eg" markdown="1">

Order a coffee in three steps. First you say how you'd like it: strong, no sugar. Then you hand over your cup. Then you drink from it, as often as you want. Settings, function, calls. Those are the three layers, in order.

</div>

```python
import random
import time

def retry(attempts=3, first_wait=0.5, on=(ConnectionError, TimeoutError),
          sleep=time.sleep, jitter=random.random):
    def decorate(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(1, attempts + 1):
                try:
                    return fn(*args, **kwargs)
                except on:
                    if attempt == attempts:
                        raise
                    wait = first_wait * 2 ** (attempt - 1)
                    sleep(wait + wait * 0.1 * jitter())
        return wrapper
    return decorate
```

Read the middle slowly. Try the function, and if it works, return at once. If it fails with an error we expected, and this was the last attempt, let the error out. Otherwise wait, and go round again. An error we didn't list isn't caught at all, so it leaves immediately. That's deliberate.

The bare `raise` matters. It sends the original error onwards, with its full history. Returning `None` there would turn a failure into a mystery.

## Testing the wait without waiting

The function that sleeps is a setting too. In a test, we pass in one that writes the wait down and doesn't wait. The test finishes instantly, and we can see the exact pattern.

```python
waits = []

def flaky(fail_times):
    calls = {"n": 0}

    @retry(attempts=4, first_wait=1, sleep=waits.append, jitter=lambda: 0)
    def fetch():
        calls["n"] += 1
        if calls["n"] <= fail_times:
            raise TimeoutError(f"attempt {calls['n']} timed out")
        return f"ok after {calls['n']} calls"

    return fetch

print(flaky(2)(), waits)

waits.clear()
try:
    flaky(9)()
except TimeoutError as e:
    print("gave up:", e, waits)
```

```text
ok after 3 calls [1.0, 2.0]
gave up: attempt 4 timed out [1.0, 2.0, 4.0]
```

Two failures, then success, with waits of one and two seconds. When it never recovers, there are four attempts and only three waits. Off-by-one mistakes hide in exactly that place, so it's worth checking both.

<div class="st-eg" markdown="1">

A fence with four posts has three gaps. Four attempts have three waits. When you're unsure about a count, draw the fence.

</div>

Passing in the clock or the sleep function is called injecting a dependency. It sounds grand. It only means that the test gets to choose.

## Explain it in your own words

<details class="fm-q"><summary>What does the at sign do?</summary><div><p>It passes the function defined below it to the decorator, and keeps the result under the original name.</p></div></details>
<details class="fm-q"><summary>Why does <code>retry</code> have three layers and <code>announce</code> only two?</summary><div><p><code>retry</code> takes settings. The outer layer receives them, the middle one receives the function, and the inner one runs at each call.</p></div></details>
<details class="fm-q"><summary>What is jitter for?</summary><div><p>It spreads callers out. Without it, everyone who failed together would come back together, and knock the service over again.</p></div></details>
