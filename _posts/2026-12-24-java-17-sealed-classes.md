---
title: "Java Sealed Classes: Who Is Allowed to Join the Family?"
subtitle: "Closed sets of types, from Java 17."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 17
description: "What sealed classes and interfaces do, how permits, final and non-sealed work, and why a closed list of types makes code safer to change."
full_text: true
hook: >-
  The payment code handles three kinds of payment. It was written with care for exactly three. One Friday, somebody in another team adds a fourth, and no part of the program objects. The money objects on Monday.
questions:
  - "How is a sealed type different from a final class or an enum?"
  - "What must each member of the family declare?"
  - "When should you leave a type open?"
burning: "Why would you ever want to stop people from extending your code?"
plot: >-
  Java 17, in September 2021, is the long-term release that followed 11. Its main change to the language is a small one with long consequences: you can now say who's allowed to extend a type.
climax: >-
  **Because "that's all of them" is worth knowing.** When the compiler knows the full list, it can find every place that must change on the day you add one more. An open type gives other people freedom. A sealed type gives everyone certainty.
---

## Three doors, and one was missing

Before Java 17 you had two choices. A `final` class can't be extended by anyone. Any other public class can be extended by everyone. What people often wanted was in between: these three, and no others.

An enum gives you a closed list, but every value has the same fields. A card payment has the last four digits. A bank transfer has a reference. Cash has neither. They're different shapes.

## A family with a guest list

The word `sealed` closes the list, and `permits` names who's on it.

```java
sealed interface Payment permits Card, Transfer, Cash {}
record Card(String lastFour, int rupees) implements Payment {}
record Transfer(String reference, int rupees) implements Payment {}
record Cash(int rupees) implements Payment {}

static String receipt(Payment p) {
    if (p instanceof Card c) return "Card ending " + c.lastFour() + ": " + c.rupees();
    if (p instanceof Transfer t) return "Transfer " + t.reference() + ": " + t.rupees();
    if (p instanceof Cash c) return "Cash: " + c.rupees();
    throw new AssertionError("unknown payment");
}

System.out.println(receipt(new Card("4421", 180)));
System.out.println(receipt(new Cash(95)));
```

```text
Card ending 4421: 180
Cash: 95
```

Now let the Friday colleague try to add a voucher.

```java
record Voucher(String code) implements Payment {}
```

```text
error: class is not allowed to extend sealed class: Payment (as it is not listed in its 'permits' clause)
```
{: .refused}

The door is shut, politely and early. They can still add it, but they have to edit the list, and then everyone can see that the family has changed.

If the whole family lives in one source file, you can leave out `permits`. Java reads the list from the file.

## Each member must choose


It can be `final`, so the line ends here. Records are final already, which is why they fit so well. It can be `sealed` itself, with a guest list of its own. Or it can be `non-sealed`, which opens the door again for anybody below that point.

```java
sealed interface Vehicle permits Van, Bike, Hired {}
final class Van implements Vehicle {}
final class Bike implements Vehicle {}
non-sealed interface Hired extends Vehicle {}
class Lorry implements Hired {}

System.out.println(new Lorry() instanceof Vehicle);
System.out.println(Vehicle.class.isSealed() + " " + Vehicle.class.getPermittedSubclasses().length);
```

```text
true
true 3
```

The company's own vehicles are fixed. Hired ones can be anything, and the word `non-sealed` says so aloud. The members have to live near the parent, in the same module, or in the same package if you don't use modules.

## The line that shouldn't be there

Look again at the receipt method. Its last line throws an error for an unknown payment. We know that there can't be one. The reader knows. In Java 17, the ordinary compiler still can't use that knowledge here, so the line stays.

In Java 21 it goes away. A switch can look at types, and because the family is sealed, the compiler can check that every member is covered. Add a voucher to the list, and every switch that forgot it stops compiling. Sealed types were the first half of that idea, and they wait for the second.

## Leave most doors open

Sealing suits a set that you own and that's complete by nature: kinds of payment, results of a call, steps in a process. It's wrong for a plug-in, or for an interface that others are meant to implement, or that your tests want to replace with a stand-in.

It also turns an old piece of advice round. We were taught to put behaviour inside the classes, so that a new type needs no changes elsewhere. That's still best when new types come often. When the types are settled and new operations come often, a sealed family with the operations outside is easier to live with.

## What else came with 17

The other change in 17 was felt more than it was seen. Java's internal classes, which had been guarded by warnings since Java 9, were now locked. Libraries that had been reaching inside had to be updated. The piece on upgrading shows what that looks like.

## Explain it in your own words

<details class="fm-q"><summary>How does a sealed type differ from an enum?</summary><div><p>An enum has a fixed list of values with the same fields. A sealed type has a fixed list of types, and each can have its own fields and as many objects as you like.</p></div></details>
<details class="fm-q"><summary>What must a member of a sealed family declare?</summary><div><p>That it’s <code>final</code>, <code>sealed</code> or <code>non-sealed</code>. Records are already final.</p></div></details>
<details class="fm-q"><summary>When is sealing a mistake?</summary><div><p>When others are meant to add their own types, as with plug-ins, or when your tests need a stand-in.</p></div></details>
