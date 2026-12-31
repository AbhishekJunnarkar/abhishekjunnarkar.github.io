---
title: "Python Testing: What Should You Check Before You Trust Your Own Code?"
subtitle: "Small tests, type hints, and the habit of trying to break your own work."
date: 2026-12-24
minutes: 6
series: python-one-question-at-a-time
tags: ["Python"]
description: "How to write a clear test, test for errors, avoid the network with a stand-in, and use type hints for what they’re good at."
full_text: true
hook: >-
  The code works. You ran it, you looked at the answer, and the answer was right. Three weeks later a parcel weighing exactly ten kilos is charged twice, and nobody ever tried exactly ten.
questions:
  - "What does a good test look like?"
  - "How do you test something that calls the outside world?"
  - "Do type hints check anything?"
burning: "If you only have time for three tests, which three?"
plot: >-
  We'll test a small pricing rule from the invented parcel company, and then something harder, a function that calls another service. Along the way, we'll see what type hints promise and what they don't.
climax: >-
  **One ordinary case, one case sitting exactly on the edge, and one that must be refused.** The first shows that it works. The second is where the mistakes live. The third proves that your code can say no.
---

## The rule we're testing

Parcels up to ten kilos cost one hundred rupees. Heavier ones cost ten rupees more for each extra kilo. Nothing can weigh zero or less.

```python
def delivery_price(kg: float) -> float:
    if kg <= 0:
        raise ValueError("Weight must be more than zero")
    return 100 + max(0, kg - 10) * 10
```

## Three parts to a test

A good test reads like a short story. Set the scene, do one thing, check what happened. The name says what should be true, so that when it fails, the name alone tells you what broke.

<div class="st-eg" markdown="1">

Take the van. Set the scene: an empty van that holds two parcels. Do one thing: load three. Check: the third was refused. If you can't tell a test in three short sentences like that, it's probably testing two things.

</div>

With `pytest`, a test is a function whose name begins with "test", and a check is a plain `assert`. When several examples follow the same shape, list them as data.

```python
import pytest

@pytest.mark.parametrize("kg, expected", [
    (2, 100),
    (10, 100),
    (10.5, 105),
    (30, 300),
])
def test_price_follows_the_weight(kg, expected):
    assert delivery_price(kg) == expected

@pytest.mark.parametrize("kg", [0, -1])
def test_impossible_weights_are_refused(kg):
    with pytest.raises(ValueError, match="more than zero"):
        delivery_price(kg)
```

That's six tests in a few lines. The second function matters as much as the first. It checks that the code refuses what it should refuse, for the reason we expect.

<div class="st-eg" markdown="1">

Here's the breaking on purpose, done by hand. Suppose somebody wrote nine where the rule says ten. The two kilo parcel still costs a hundred, so an easy test wouldn't notice. The ten kilo parcel now costs a hundred and ten.

```python
def wrong_price(kg):
    return 100 + max(0, kg - 9) * 10

print(delivery_price(2) == wrong_price(2), delivery_price(10) == wrong_price(10))
```

```text
True False
```

</div>

I like to break the code on purpose once: change a sign and run the tests. If they still pass, they were only decoration.

## When the code calls the outside world

A test shouldn't need the network, today's date or luck. If a function reaches out for those things itself, it's hard to test. If they're passed in, the test can pass in a stand-in.

<div class="st-eg" markdown="1">

A greeting depends on the hour. If the function looks at the clock itself, you'd have to run the test at breakfast. Pass the hour in, and you can test the morning at midnight.

```python
def greeting(hour):
    return "Good morning" if hour < 12 else "Hello"

print(greeting(9), "|", greeting(12))
```

```text
Good morning | Hello
```

</div>

```python
def notify(parcel, send):
    if not parcel.get("phone"):
        return "skipped"
    send(parcel["phone"], f"{parcel['code']} is out for delivery")
    return "sent"

def test_customer_without_a_phone_is_skipped():
    sent = []
    result = notify({"code": "PX-1"}, send=lambda *message: sent.append(message))
    assert result == "skipped"
    assert sent == []

test_customer_without_a_phone_is_skipped()

sent = []
print(notify({"code": "PX-2", "phone": "555-0100"}, lambda *m: sent.append(m)))
print(sent)
```

```text
sent
[('555-0100', 'PX-2 is out for delivery')]
```

The stand-in is a list that remembers what it was given. For bigger jobs there's `Mock` in the standard library. Start with something this simple, though. A test full of mocks often ends up testing the mocks.

## What type hints promise

A type hint says what you intend. Python itself doesn't enforce it while the program runs. You can pass text to a function that asks for a number, and nothing stops you until something breaks inside.

<div class="st-eg" markdown="1">

A label on a jar says "sugar". Nothing stops you from filling it with salt. The label helps everyone who reads it, and a type checker is the friend who tastes the jar before the guests arrive.

</div>

```python
def label(code: str, copies: int = 1) -> str:
    return " ".join([code] * copies)

print(label("PX-9", copies=True))
print(label.__annotations__["copies"])
```

```text
PX-9
<class 'int'>
```

The value came from a separate tool, a type checker such as `mypy` or `pyright`, and your editor. They read the hints and find mistakes before you run anything. The most valuable hint is the one that admits something may be missing. "Text or None" makes the checker ask, at each use, whether you've thought about the None.

Data that arrives from outside is another matter. Hints don't check it. Validate it at the door, by hand or with a library such as Pydantic.

## Small enough to test

When a function is hard to test, the test is telling you something. Usually the function does three jobs: it fetches, decides and saves. Pull the deciding out into a function of its own. It'll need no stand-ins at all, and that's where most of your tests belong.

## Explain it in your own words

<details class="fm-q"><summary>Why test exactly ten kilos?</summary><div><p>Because the rule changes there. “Up to ten” and “under ten” differ at only one value, and that’s the value people forget to try.</p></div></details>
<details class="fm-q"><summary>How do you test code that sends messages?</summary><div><p>Pass the sending function in. In the test, pass one that records what it was asked to send, and then check the record.</p></div></details>
<details class="fm-q"><summary>Do type hints stop bad data at run time?</summary><div><p>No. Python ignores them while running. Type checkers use them beforehand, and outside data needs real validation.</p></div></details>
