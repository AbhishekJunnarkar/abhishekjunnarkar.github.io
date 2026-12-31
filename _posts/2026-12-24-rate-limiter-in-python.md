---
title: "Rate Limiter in Python: How Do You Say “Slow Down” Fairly?"
subtitle: "A small machine that allows so many calls a minute, and forgets the rest."
date: 2026-12-24
minutes: 7
series: python-one-question-at-a-time
tags: ["Python", "Architecture"]
description: "Build a sliding window rate limiter with a deque, test it with a pretend clock, and compare it with a fixed window and a token bucket."
full_text: true
hook: >-
  The rule says five calls a minute. At 9:00 and 59 seconds, somebody makes five calls. At 9:01 exactly, they make five more. That's ten calls in one second, and the counter says every one of them was allowed.
questions:
  - "Why does the obvious counter let people cheat?"
  - "How do you remember calls without remembering them for ever?"
  - "How can you test a whole minute in no time at all?"
burning: "What goes wrong on the day you run two copies of it?"
plot: >-
  We'll look at why the obvious design leaks, build one that doesn't in about fifteen lines, and compare it with the design that many public services prefer.
climax: >-
  **Each copy keeps its own count, so your limit quietly doubles.** Two servers allowing five calls each allow ten. The count has to live in one shared place, such as Redis, and reading it and adding to it must happen as a single step. Otherwise two copies can both see room for one more.
---

## The counter that leaks

The simplest limiter counts calls in each clock minute, and starts again from zero when the minute changes. It's called a fixed window. It's cheap, and it has the hole you've just seen: a caller can crowd the end of one minute and the start of the next.

The repair is to stop caring about the clock's minutes. Ask a different question each time: how many calls were there in the last sixty seconds, counting back from now?

<div class="st-eg" markdown="1">

The limit is five. Calls came at ten, twenty, thirty, forty and fifty seconds past nine. A sixth arrives at sixty-five seconds. Look back one minute, to five seconds past. All five are still in view, so the answer is no. At seventy seconds, the first one drops out of view, and there's room again.

</div>

## A window that slides

We keep the time of each accepted call, in order, oldest first. When a new call arrives, we throw away every time that's more than a minute old. Then we count what's left. If there's room, we write this call down and say yes. If not, we say no.

<div class="st-eg" markdown="1">

Think of a small car park with five places, where each car leaves exactly an hour after it came in. The first in is always the first out. So the guard only ever looks at the car nearest the exit.

</div>

A `deque` suits this well. It adds to one end and removes from the other in a single quick step, where a list would have to shuffle everything along.

```python
import time
from collections import defaultdict, deque

class RateLimiter:
    def __init__(self, limit, per_seconds, clock=time.monotonic):
        self.limit = limit
        self.per_seconds = per_seconds
        self.clock = clock
        self.calls = defaultdict(deque)

    def allow(self, caller):
        now = self.clock()
        times = self.calls[caller]
        while times and now - times[0] >= self.per_seconds:
            times.popleft()
        if len(times) >= self.limit:
            return False
        times.append(now)
        return True
```

Every caller has a separate queue, so one noisy caller can't use up everyone else's share. That's the "fairly" in the question.

The clock is `monotonic`, not the ordinary one. The ordinary clock can jump backwards when the computer corrects its time. A monotonic clock only goes forward.

## Testing a minute in no time

The clock is passed in, so a test can bring its own and move it by hand.

```python
now = 0.0
limiter = RateLimiter(limit=5, per_seconds=60, clock=lambda: now)

now = 59.0
print([limiter.allow("meera") for _ in range(6)])

now = 60.0
print("a second later:", limiter.allow("meera"))
print("someone else:", limiter.allow("ravi"))

now = 119.0
print("a minute after the burst:", limiter.allow("meera"))
```

```text
[True, True, True, True, True, False]
a second later: False
someone else: True
a minute after the burst: True
```

The trick from the opening no longer works. A new clock minute doesn't bring five new calls.

## What it costs

Each check is quick. A call's time is added once and removed once, so over many calls the work per call stays constant. Memory is the real cost, because we keep one time for every accepted call. Five a minute is nothing. Five thousand a minute, for a million callers, is a lot.

There's a slow leak as well. A caller who never returns keeps an entry in the dictionary for ever. A long-running service would sweep out the quiet ones from time to time.

## The other popular design

A token bucket keeps two numbers for each caller, however busy they are. Picture a bucket that holds five tokens and refills at a steady drip. Each call takes a token. If the bucket is empty, the answer is no.

<div class="st-eg" markdown="1">

You get two free coffees on a card, and the card earns one more every two hours. Drink both at once if you like. Then you wait. Stay away for a week, and you still have two, because the card never holds more than two. That limit is the size of the bucket.

</div>

```python
class TokenBucket:
    def __init__(self, size, per_second, clock):
        self.size, self.per_second, self.clock = size, per_second, clock
        self.tokens, self.last = size, clock()

    def allow(self):
        now = self.clock()
        self.tokens = min(self.size, self.tokens + (now - self.last) * self.per_second)
        self.last = now
        if self.tokens < 1:
            return False
        self.tokens -= 1
        return True

now = 0.0
bucket = TokenBucket(size=2, per_second=0.5, clock=lambda: now)
print([bucket.allow() for _ in range(3)])
now = 2.0
print([bucket.allow() for _ in range(2)])
```

```text
[True, True, False]
[True, False]
```

It allows a short burst and then holds people to the steady rate. It's gentle on memory. In exchange, it can't promise "never more than five in any sixty seconds", because a full bucket plus the drip can add up to more.

So the choice depends on the promise. If the limit is a hard rule, use the sliding window. If it's there to keep traffic smooth, use the bucket.

When you do say no, be helpful. Web services answer with status 429 and tell the caller how long to wait.

## Explain it in your own words

<details class="fm-q"><summary>What’s wrong with counting per clock minute?</summary><div><p>A caller can use the full allowance at the end of one minute and again at the start of the next, which is double the limit in a moment.</p></div></details>
<details class="fm-q"><summary>Why use a deque here?</summary><div><p>Old times leave from the front and new ones join at the back. A deque does both quickly. Removing from the front of a list moves every other item.</p></div></details>
<details class="fm-q"><summary>When would you choose a token bucket?</summary><div><p>When short bursts are fine, when there are many callers, or when the limit is high, because it stores two numbers per caller and not one time per call.</p></div></details>
