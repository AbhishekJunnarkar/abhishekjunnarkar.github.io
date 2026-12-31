---
title: "Circuit Breaker in Python: How Does Code Learn to Stop Calling?"
subtitle: "Three states, one timer, and the courage to fail quickly."
date: 2026-12-24
minutes: 7
series: python-one-question-at-a-time
tags: ["Python", "Resilience"]
description: "Build a circuit breaker with closed, open and half-open states, see every change of state in a test, and learn where it belongs beside retries."
full_text: true
hook: >-
  The address service is down. Every request to it waits thirty seconds and then fails. Your own service is perfectly healthy, but all its workers are now standing in a queue, waiting for something that isn't coming. By 9:20, you're down too.
questions:
  - "Why is failing quickly kinder than waiting?"
  - "What are the three states, in plain words?"
  - "Where do retries fit in?"
burning: "When things look better, why let only one request through?"
plot: >-
  Your house has a device for this. When something goes wrong on a circuit, a switch flips, and the power stays off until somebody checks. We'll build the same switch in software, and test every change it can make.
climax: >-
  **Because a service that has just stood up can be knocked straight back down.** Everyone who was waiting would arrive at once, on the weakest moment it has. One careful request answers the question "are you well?" without making the answer no.
---

## Three states, in plain words

- **Closed:** everything's normal. Calls go through. The name comes from electricity, where a closed circuit is one that works.
- **Open:** too many failures in a row. Calls are refused at once, without touching the sick service.
- **Half-open:** enough time has passed. One trial call may go through. If it works, we close. If it fails, we open again and wait longer.

Refusing at once sounds harsh. But a caller who hears "no" in a millisecond can do something useful: show yesterday's data, use a simpler method, or say sorry. A caller left waiting can do nothing, and holds up everyone behind them.

<div class="st-eg" markdown="1">

Your favourite restaurant is closed for repairs. A sign on the door sends you elsewhere in a second. Without the sign, you'd sit at a table for half an hour, waiting for a menu. The sign is the kinder answer.

</div>

## The switch

The breaker wraps a call. Before the call, it asks whether it's allowed. Afterwards, it writes down how it went.

```python
import time

class CircuitOpen(Exception):
    pass

class CircuitBreaker:
    def __init__(self, max_failures=3, rest_seconds=30, clock=time.monotonic):
        self.max_failures = max_failures
        self.rest_seconds = rest_seconds
        self.clock = clock
        self.state = "closed"
        self.failures = 0
        self.opened_at = None

    def call(self, fn, *args, **kwargs):
        if self.state == "half-open":
            raise CircuitOpen("a trial call is already running")
        if self.state == "open":
            if self.clock() - self.opened_at < self.rest_seconds:
                raise CircuitOpen("resting")
            self.state = "half-open"
        try:
            result = fn(*args, **kwargs)
        except Exception:
            self._failed()
            raise
        self._worked()
        return result

    def _failed(self):
        self.failures += 1
        if self.state == "half-open" or self.failures >= self.max_failures:
            self.state = "open"
            self.opened_at = self.clock()

    def _worked(self):
        self.state = "closed"
        self.failures = 0
```

Notice that the breaker doesn't swallow the error. It takes a note and lets the error continue. The caller still needs to know.

Notice too that one success resets the count. We're looking for failures in a row, not failures over all time. Otherwise a healthy service with a rare hiccup would trip the switch by Friday.

<div class="st-eg" markdown="1">

The switch opens at three failures. Fail, fail, work, fail, fail: still closed, because there were never three in a row. Fail, fail, fail: open.

```python
def longest_row(results):
    row = longest = 0
    for ok in results:
        row = 0 if ok else row + 1
        longest = max(longest, row)
    return longest

print(longest_row([False, False, True, False, False]))
print(longest_row([False, False, False]))
```

```text
2
3
```

</div>

## Walk through every change

A test for a breaker should visit each state. As with any code about time, we bring our own clock.

```python
now = 0
breaker = CircuitBreaker(max_failures=2, rest_seconds=30, clock=lambda: now)

def broken():
    raise ConnectionError("no answer")

def healthy():
    return "address found"

def attempt(fn):
    try:
        outcome = breaker.call(fn)
    except (ConnectionError, CircuitOpen) as e:
        outcome = f"{type(e).__name__}"
    print(f"{now:>3}s  {outcome:16} now {breaker.state}")

attempt(broken)
attempt(broken)
attempt(healthy)
now = 30
attempt(broken)
now = 45
attempt(healthy)
now = 60
attempt(healthy)
```

```text
  0s  ConnectionError  now closed
  0s  ConnectionError  now open
  0s  CircuitOpen      now open
 30s  ConnectionError  now open
 45s  CircuitOpen      now open
 60s  address found    now closed
```

Follow the story. Two failures open the switch. The third call is refused, even though it would have worked, because we haven't checked yet. After thirty seconds the trial fails, so the rest starts again. At sixty seconds the trial works, and life goes back to normal.

## What this small version leaves out

- **Which errors count.** A "not found" means that the service is well and answered you. Only count failures that say something about its health, such as timeouts and refused connections.
- **Threads.** Two threads could both see an open switch at the same instant, and both start a trial. A lock around the state checks fixes that. Don't hold the lock during the call itself.
- **A rate, not a row.** Busy services often use "half of the last hundred calls failed", because failures don't always come in a row.
- **Telling someone.** A change of state is news. Log it and put it on a dashboard.

## Retries, timeouts and the breaker

These three work as a team. The timeout decides how long one call may take. The retry handles a brief stumble. The breaker handles a real fall. Without a breaker, retries make a bad day worse, because every caller asks three times as often.

<div class="st-eg" markdown="1">

You phone a shop. The timeout is how long you let it ring. The retry is calling again after a minute. The breaker is deciding, after three tries, that they must be closed, and leaving them alone until after lunch.

</div>

So the breaker should be able to stop the retries. When it says the circuit is open, don't try again. There's a fuller design view in my field note on [circuit breakers](/field-manual/circuit-breakers/).

## Explain it in your own words

<details class="fm-q"><summary>Why is it called open when nothing gets through?</summary><div><p>The words come from electricity. In an open circuit there’s a gap, so no current flows. Closed means connected and working.</p></div></details>
<details class="fm-q"><summary>Why does a success reset the failure count?</summary><div><p>We care about failures in a row, which suggest that the service is down. Scattered failures over a week don’t.</p></div></details>
<details class="fm-q"><summary>Should a “not found” answer count as a failure?</summary><div><p>No. The service is healthy and gave a correct answer. Counting it could cut off a service that works.</p></div></details>
