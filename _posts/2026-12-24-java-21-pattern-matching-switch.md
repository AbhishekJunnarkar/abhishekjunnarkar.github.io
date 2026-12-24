---
title: "Java Pattern Matching: Can a Switch Look Inside an Object?"
subtitle: "Records, sealed types and switch come together in Java 21."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 21
description: "How pattern matching for switch and record patterns work in Java 21, with guards, null handling and a compiler that finds the case you forgot."
full_text: true
hook: >-
  For years, Java collected small pieces that didn't seem to belong together. A shorter instanceof. A switch with arrows. Data in one line. A family with a guest list. In Java 21, somebody put the last piece in, and it turned out to be one picture.
questions:
  - "How do you take an object apart in one line?"
  - "Why does the order of the cases matter?"
  - "What happens to null?"
burning: "What does the compiler know now that it couldn’t know before?"
plot: >-
  We'll return to the payments from the sealed classes piece, and rewrite the method that had an embarrassing line at the end.
climax: >-
  **That you've finished.** The sealed list says who can turn up, the records say what they carry, and the switch shows what you do with each. For the first time the compiler can lay the three side by side and tell you, before anything runs, that nobody has been forgotten.
---

## Asking what it is


```java
sealed interface Payment permits Card, Transfer, Cash, Refund {}
record Card(String lastFour, int rupees) implements Payment {}
record Transfer(String reference, int rupees) implements Payment {}
record Cash(int rupees) implements Payment {}
record Refund(Payment original, String reason) implements Payment {}

static String receipt(Payment p) {
    return switch (p) {
        case Card c -> "Card ending " + c.lastFour();
        case Transfer t -> "Transfer " + t.reference();
        case Cash c -> "Cash";
        case Refund r -> "Refund, " + r.reason();
    };
}

System.out.println(receipt(new Transfer("TR-88", 900)));
```

```text
Transfer TR-88
```

There's no `default`, and no line that throws an error for the impossible. If somebody adds a fifth kind of payment, this method stops compiling until it's handled. Let's leave one out and see.

```java
static int fee(Payment p) {
    return switch (p) {
        case Card c -> 2;
        case Transfer t -> 1;
        case Cash c -> 0;
    };
}
```

```text
error: the switch expression does not cover all possible input values
```
{: .refused}

## Taking it apart

If all you want is what's inside a record, you can name its parts in the pattern. Patterns can also sit inside each other, as deep as you like.

```java
static int netRupees(Payment p) {
    return switch (p) {
        case Card(var lastFour, var rupees) -> rupees;
        case Transfer(var reference, var rupees) -> rupees;
        case Cash(var rupees) -> rupees;
        case Refund(Cash(var rupees), var reason) -> -rupees;
        case Refund(var original, var reason) -> -netRupees(original);
    };
}

System.out.println(netRupees(new Card("4421", 180)));
System.out.println(netRupees(new Refund(new Card("4421", 180), "damaged")));
System.out.println(netRupees(new Refund(new Cash(95), "late")));
```

```text
180
-180
-95
```

The first refund line matches only a refund of cash. It isn't strictly needed here, since the line under it would work it out as well. It's there to show that one pattern can look two levels down. Before Java 21, that would have taken two type checks, two casts and some brackets.

## Adding a condition


```java
static String check(Payment p) {
    return switch (p) {
        case Cash(var rupees) when rupees > 50_000 -> "ask a manager";
        case Cash c -> "fine";
        case Refund r when r.original() instanceof Refund -> "a refund of a refund?";
        case Card c -> "fine";
        case Transfer t -> "fine";
        case Refund r -> "fine";
    };
}

System.out.println(check(new Cash(60_000)));
System.out.println(check(new Refund(new Refund(new Cash(10), "late"), "again")));
```

```text
ask a manager
a refund of a refund?
```

If you put the general cash line above the special one, the special one could never run. Java treats that as an error, not as a matter of taste.

```java
static String wrongOrder(Object o) {
    return switch (o) {
        case CharSequence text -> "some text";
        case String s -> "a string";
        default -> "something else";
    };
}
```

```text
error: this case label is dominated by a preceding case label
```
{: .refused}

## And null?


```java
static String describe(Object o) {
    return switch (o) {
        case null -> "nothing at all";
        case Integer i when i < 0 -> "a negative number";
        case Integer i -> "a number";
        case String s -> "text of length " + s.length();
        default -> "something else";
    };
}

System.out.println(describe(null) + ", " + describe(-4) + ", " + describe("Pune"));
```

```text
nothing at all, a negative number, text of length 4
```

Note that `default` doesn't catch null. You have to name it.

## Where this fits

This style suits data that arrives in several known shapes: the results of a call, messages from a queue, steps in a workflow. It doesn't replace ordinary methods on objects. If each payment has one natural fee, give the payment a `fee` method. If ten different reports each want something else from a payment, keep those in the reports, and let the switch hold them to the full list.

## Explain it in your own words

<details class="fm-q"><summary>What’s a record pattern?</summary><div><p>A pattern that checks for a record type and names its parts in the same step, such as <code>case Cash(var rupees)</code>. Patterns can be nested.</p></div></details>
<details class="fm-q"><summary>Why does the order of cases matter?</summary><div><p>They’re tried from the top. A general case above a special one would hide it, so the compiler refuses.</p></div></details>
<details class="fm-q"><summary>Why leave out <code>default</code> with a sealed type?</summary><div><p>So that the compiler tells you about every switch that needs changing when a new type joins the family.</p></div></details>
