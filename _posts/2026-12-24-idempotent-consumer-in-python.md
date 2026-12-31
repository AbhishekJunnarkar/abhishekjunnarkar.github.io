---
title: "Idempotent Consumer in Python: What If the Same Message Arrives Twice?"
subtitle: "Duplicates, poisoned messages, and why replaying a day should change nothing."
date: 2026-12-24
minutes: 7
series: python-one-question-at-a-time
tags: ["Python", "Architecture"]
description: "Why queues deliver a message more than once, how to ignore repeats safely, and how to set aside a bad message without stopping the line."
full_text: true
hook: >-
  Meera pays 250 rupees. The message is handled, and the money is added. Then the connection drops before the program can say "done". The queue does the sensible thing, and sends the message again. Meera now has 500.
questions:
  - "Why would a queue send the same message twice?"
  - "How can a program tell a repeat from a new payment?"
  - "What do you do with a message that fails every time?"
burning: "What happens if the program dies between doing the work and remembering that it did?"
plot: >-
  We'll follow one day of payment messages at the invented parcel company, with a duplicate and a broken one hidden among them. By the end, you can play the whole day again, and the balances won't move.
climax: >-
  **Then it does the work twice, unless the two are saved together.** Write the new balance and the message's id in one database transaction, so that either both are kept or neither is. With that in place, a crash at any point leaves a state you can safely try again from.
---

## Why repeats happen

A queue can't see inside your program. It only knows whether you said "done". If your answer doesn't arrive, there are two explanations: you crashed before the work, or you finished it and the answer got lost. The queue can't tell which.

So it has to choose. It can send the message again, and risk a repeat. Or it can stay quiet, and risk losing it. Most queues choose the repeat, and call it "at least once" delivery. For payments, that's the right choice. A repeat can be spotted. A lost message can't.

The spotting is our job.

## Doing it twice, changing it once

An action is idempotent if doing it again changes nothing. Setting a light to "on" is idempotent. Pressing a switch isn't. "Set the address to Market Road" is safe to repeat. "Add 250" isn't.

<div class="st-eg" markdown="1">

Press the lift button five times, and one lift comes. That's idempotent. Put a coin in a drinks machine five times, and you've paid five times. That isn't.

```python
light = "off"
parcels = 0
for _ in range(3):
    light = "on"
    parcels += 1
print(light, parcels)
```

```text
on 3
```

</div>

When the action isn't naturally safe, give each message an id, and remember the ids you've handled. The id must come from the sender, and stay the same when the message is sent again. If you make up a new id on arrival, every repeat looks new.

<div class="st-eg" markdown="1">

A guest list at a door works the same way. Meera's ticket is number seventeen. The guard ticks seventeen, and she goes in. If ticket seventeen turns up again, the guard sees the tick. It wouldn't work if the guard gave each arriving guest a new number.

</div>

## The consumer

```python
import json

class Consumer:
    def __init__(self, max_attempts=3):
        self.balances = {}
        self.handled = set()
        self.set_aside = []
        self.max_attempts = max_attempts

    def apply(self, message):
        amount = message["amount"]
        if not isinstance(amount, int) or amount <= 0:
            raise ValueError(f"bad amount {amount!r}")
        who = message["customer"]
        self.balances[who] = self.balances.get(who, 0) + amount

    def receive(self, raw):
        try:
            message = json.loads(raw)
            key = message["id"]
        except (ValueError, KeyError, TypeError) as e:
            self.set_aside.append((raw, f"unreadable: {type(e).__name__}"))
            return "set aside"
        if key in self.handled:
            return "repeat, ignored"
        for attempt in range(1, self.max_attempts + 1):
            try:
                self.apply(message)
            except ConnectionError as e:
                if attempt == self.max_attempts:
                    self.set_aside.append((raw, str(e)))
                    return "set aside"
            except (ValueError, KeyError) as e:
                self.set_aside.append((raw, str(e)))
                return "set aside"
            else:
                self.handled.add(key)
                return "applied"
```

The amounts are whole numbers of paise in a real system. Here they're whole rupees.

Look at how the failures are sorted. A lost connection may get better, so we try again. A negative amount won't improve, however often we ask, so it's set aside straight away.

<div class="st-eg" markdown="1">

A letter comes back. If the postman says "nobody was home", try again tomorrow. If the postman says "there's no such street", trying tomorrow won't help. Before you write a retry, ask which postman you're listening to.

</div>

## One day, played twice

```python
day = [
    '{"id": "m1", "customer": "meera", "amount": 250}',
    '{"id": "m2", "customer": "ravi", "amount": 100}',
    '{"id": "m1", "customer": "meera", "amount": 250}',
    '{"id": "m3", "customer": "ravi", "amount": -5}',
    'not even json',
    '{"id": "m4", "customer": "meera", "amount": 50}',
]

consumer = Consumer()
for raw in day:
    print(consumer.receive(raw))
print(consumer.balances)

before = dict(consumer.balances)
for raw in day:
    consumer.receive(raw)
print("after replaying the day:", consumer.balances == before)
```

```text
applied
applied
repeat, ignored
set aside
set aside
applied
{'meera': 300, 'ravi': 100}
after replaying the day: True
```

This is a quiet superpower. If you ever doubt yesterday's numbers, you can run yesterday again.

## The side table for bad messages

A message that always fails is called a poison message. If the program keeps trying it, everything behind it waits. If the program drops it, the evidence is gone.

The answer is a separate queue, often called a dead letter queue. Put the message there with the reason, and carry on. It isn't a bin. Somebody has to look at it, so raise an alert when it grows, and have a way to send repaired messages back through the front door.

Our replay put the bad messages aside a second time. In a real system, you'd remember those ids too, so that the list doesn't fill with copies.

## How long should you remember?

The set of handled ids grows for ever. You don't need for ever. You need longer than the longest time a repeat could take to arrive. If the queue keeps messages for seven days, remember ids for a little more than that.

Better still, let the database refuse the repeat for you. Give the message id a unique rule, and a second insert simply fails.

## Order is a separate promise

Ignoring repeats doesn't put messages in order. "Parcel delivered" can arrive before "parcel sent". Many systems keep order only within a group, such as one customer or one parcel. If order matters to you, put a version number in each message, and ignore anything older than what you already have.

<div class="st-eg" markdown="1">

Version three says "delivered". Then version two arrives late, and says "on its way". If you simply store the latest arrival, the delivered parcel is back on the road. Compare the versions, two is older than three, and the late message is ignored.

</div>

## Explain it in your own words

<details class="fm-q"><summary>What does “at least once” mean?</summary><div><p>Every message will arrive, but some may arrive more than once. The receiver must be able to spot a repeat.</p></div></details>
<details class="fm-q"><summary>Why must the sender choose the id?</summary><div><p>Because it has to be the same on every resend. An id made on arrival would be new each time, and repeats would look like fresh messages.</p></div></details>
<details class="fm-q"><summary>Why not retry a bad amount?</summary><div><p>Nothing about it will change. Retrying only blocks the messages behind it. Set it aside with a reason, and tell someone.</p></div></details>
