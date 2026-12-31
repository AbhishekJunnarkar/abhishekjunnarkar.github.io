---
title: "Python Classes: When Does a Dictionary Deserve to Become a Class?"
subtitle: "Objects, dataclasses, properties and why composition usually wins."
date: 2026-12-24
minutes: 7
series: python-one-question-at-a-time
tags: ["Python"]
description: "What self means, what a dataclass writes for you, how to protect a rule, and when to choose composition over inheritance, using one small account."
full_text: true
hook: >-
  It starts as a dictionary with three keys: owner, balance, transactions. A week later somebody misspells "balance". A month later the balance is minus forty, and nobody can say which line of code allowed it.
questions:
  - "What is self, really?"
  - "What does a dataclass write for you?"
  - "Should one class inherit from another, or hold one?"
burning: "When does a dictionary deserve to become a class?"
plot: >-
  The parcel company gives regular customers a prepaid account. We'll build it as a class, let Python write the dull parts, and make it impossible to spend money that isn't there.
climax: >-
  **When there's a rule to protect.** Data that just travels can stay a dictionary, or a small dataclass. The moment you catch yourself saying "this must never happen", give the data a door, and put the rule on the door.
---

## A class is a plan, an object is the thing

A class describes what something knows and what it can do. An object is one real example of it. Two customers have two account objects, made from one account class.

<div class="st-eg" markdown="1">

A cake recipe is the class. The two cakes on the table are objects. Cut a slice from one, and the other is still whole, although both came from the same recipe.

```python
class Cake:
    def __init__(self):
        self.slices = 8

mine, yours = Cake(), Cake()
mine.slices -= 1
print(mine.slices, yours.slices)
```

```text
7 8
```

</div>

Inside a method, `self` is simply the object you're talking to. When you write `account.spend(40)`, Python turns it into a call on the class, with the account passed as the first argument. That's the whole mystery. Coming from Java, where `this` is invisible, it looks odd for a day and then becomes a relief, because nothing is hidden.

## Let Python write the dull parts

A plain class needs a set-up method that copies each argument into the object. It also needs a readable way to print itself, and a way to compare two of them. A dataclass writes all three from a list of fields.

```python
from dataclasses import dataclass, field
from datetime import date
from decimal import Decimal

@dataclass(frozen=True)
class Transaction:
    on: date
    amount: Decimal
    note: str = ""

t = Transaction(date(2026, 12, 24), Decimal("250.00"), "top-up")
print(t)
print(t == Transaction(date(2026, 12, 24), Decimal("250.00"), "top-up"))
```

```text
Transaction(on=datetime.date(2026, 12, 24), amount=Decimal('250.00'), note='top-up')
True
```

The word `frozen` means it can't be changed after it's made. That suits a transaction. History shouldn't be edited. A frozen dataclass can also be a dictionary key, provided its fields are fixed values too.

<div class="st-eg" markdown="1">

You record a payment of two hundred and fifty rupees, and later try to make it nine hundred. The frozen dataclass refuses, just as a printed receipt would.

```python
try:
    t.amount = Decimal("900")
except AttributeError as e:
    print(type(e).__name__)
```

```text
FrozenInstanceError
```

</div>

Money is a `Decimal` here, built from text. An ordinary decimal number would drift by tiny amounts.

## One way in

Now the account. It holds a list of transactions and works out its balance from them, so the two can never disagree. There's one way to spend, and it checks the rule first.

```python
class NotEnoughMoney(Exception):
    pass

@dataclass
class Account:
    owner: str
    transactions: list[Transaction] = field(default_factory=list)

    @property
    def balance(self) -> Decimal:
        return sum((t.amount for t in self.transactions), Decimal("0"))

    def top_up(self, amount, on):
        if amount <= 0:
            raise ValueError("A top-up must be more than zero")
        self.transactions.append(Transaction(on, amount, "top-up"))

    def spend(self, amount, on, note):
        if amount <= 0:
            raise ValueError("Spending must be more than zero")
        if amount > self.balance:
            raise NotEnoughMoney(f"{self.owner} has {self.balance}, needs {amount}")
        self.transactions.append(Transaction(on, -amount, note))

today = date(2026, 12, 24)
account = Account("Meera's Books")
account.top_up(Decimal("500"), today)
account.spend(Decimal("120.50"), today, "PX-104")
print(account.balance)

try:
    account.spend(Decimal("900"), today, "PX-105")
except NotEnoughMoney as e:
    print("Refused:", e)
```

```text
379.50
Refused: Meera's Books has 379.50, needs 900
```

Three things are worth a second look. The `property` lets you read the balance like a plain field, while Python works it out behind the scenes. The `default_factory` gives every account its own new list, which avoids the shared default trap. And the error has a name of its own, so the calling code can catch exactly this case and nothing else.

Python won't lock the list away. A leading underscore on a name is a polite notice that says "internal, please don't touch". The language trusts you to read it.

## Is a, or has a

Inheritance says one thing is a kind of another. It's tempting, because you get all the parent's behaviour free. You also get all its future changes, whether you want them or not.

Composition says one thing has another. The account has a rule for its limit. Tomorrow you can hand it a different rule, without inventing a new kind of account.

<div class="st-eg" markdown="1">

Test it by reading the sentence aloud. "A savings account is an account" sounds right, so inheritance may fit. "An account is a daily limit" sounds silly. "An account has a daily limit" sounds right, so that's composition.

</div>

```python
@dataclass
class DailyLimit:
    most: Decimal

    def allows(self, spent_today, amount):
        return spent_today + amount <= self.most

class NoLimit:
    def allows(self, spent_today, amount):
        return True

for rule in (DailyLimit(Decimal("1000")), NoLimit()):
    print(type(rule).__name__, rule.allows(Decimal("800"), Decimal("300")))
```

```text
DailyLimit False
NoLimit True
```

The two rules share no parent. They only need the same method, and Python is happy. This is called duck typing: if it can do the job, it gets the job. When you want that promise checked by your tools, describe it with a `Protocol` from the typing module.

A fair guide is to use inheritance for a true "is a kind of", keep it one level deep, and use composition for everything else.

## Explain it in your own words

<details class="fm-q"><summary>What is <code>self</code>?</summary><div><p>The object the method was called on. Python passes it as the first argument, and it’s written out so that nothing is hidden.</p></div></details>
<details class="fm-q"><summary>Why work out the balance instead of storing it?</summary><div><p>One source of truth. If the balance and the history were both stored, a bug could make them disagree. If it becomes slow, you can store a running total, but then you must keep the two in step.</p></div></details>
<details class="fm-q"><summary>What does <code>default_factory=list</code> prevent?</summary><div><p>Every account sharing one list. It makes a fresh list for each new object.</p></div></details>
