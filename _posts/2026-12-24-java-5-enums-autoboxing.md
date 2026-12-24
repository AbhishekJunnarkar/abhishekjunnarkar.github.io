---
title: "Java Enums and Autoboxing: Why Is 127 Equal to 127, but 128 Not Equal to 128?"
subtitle: "The small conveniences of Java 5, and the trap inside one of them."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 8
description: "What enums can do beyond a list of names, how autoboxing works, why it can surprise you with numbers and nulls, and what annotations are for."
full_text: true
hook: >-
  Two parcels weigh 127 kilos. Java says that the weights are the same. Two parcels weigh 128 kilos. Java says that they're different. Nobody has touched the scales.
questions:
  - "Why is text a bad way to store a status?"
  - "What does Java do when you put a number in a list?"
  - "What does an annotation do on its own?"
burning: "What happens between 127 and 128?"
plot: >-
  Java 5 brought generics, but it also brought the small things you use every hour: enums, automatic wrapping of numbers, the short for loop, and annotations. One of them has a trap in it.
climax: >-
  **The cupboard ends.** Java keeps ready-made objects for the whole numbers from minus 128 to 127, so two 127s are the very same object. For 128 it makes a new object each time, and double equals compares objects. Compare wrapped numbers with `equals`, and the scales agree again.
---

## A status is not a piece of text

Suppose a parcel's status is a string. One day somebody writes "Delivered", somebody else writes "delivered", and a third writes "DELIVRED". All three compile, and the monthly report is wrong.

An enum is a fixed list of the allowed values. A spelling mistake no longer compiles. And because each value is a real object, it can carry data and rules.

```java
enum Status {
    BOOKED("Booked"), ON_VAN("On the van"), DELIVERED("Delivered");

    private final String label;
    Status(String label) { this.label = label; }

    String label() { return label; }
    boolean canMoveTo(Status next) { return next.ordinal() == ordinal() + 1; }
}

System.out.println(Status.ON_VAN.label());
System.out.println(Status.BOOKED.canMoveTo(Status.ON_VAN));
System.out.println(Status.BOOKED.canMoveTo(Status.DELIVERED));
```

```text
On the van
true
false
```

The rule about moving one step at a time lives with the status, not in five different screens. There's only ever one object for each value, so with enums double equals is safe, and it's the usual way to compare them.

One caution. `ordinal` is the position in the list. Using it inside the enum is fine. Don't store it in a database, because one new value in the middle would change the meaning of every old row. Store the name.

There are also two collections made for enums, `EnumMap` and `EnumSet`. They're small, quick, and keep the values in the order you declared them.

```java
Map<Status, Integer> board = new EnumMap<>(Status.class);
board.put(Status.DELIVERED, 40);
board.put(Status.BOOKED, 12);
System.out.println(board);
```

```text
{BOOKED=12, DELIVERED=40}
```

## Boxes for numbers


Most of the time you don't notice. Then you compare two boxes.

```java
Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println(a == b);
System.out.println(c == d);
System.out.println(c.equals(d));
```

```text
true
false
true
```

Nothing in the code tells you which of these you'll get. Tests with small numbers pass. Production has bigger numbers.

## Empty boxes


```java
Map<String, Integer> stock = new HashMap<>();
stock.put("tape", 3);
try {
    int labels = stock.get("labels");
} catch (NullPointerException e) {
    System.out.println("there was no box to open");
}
System.out.println(stock.getOrDefault("labels", 0));
```

```text
there was no box to open
0
```

Boxing has a cost too. Adding up a million numbers in a `Long` makes a great many little objects for nothing. Use the primitive types for counting and arithmetic, and the boxes only when a collection or a missing value calls for them.

## The short loop, and as many arguments as you like

The for-each loop came in the same release. So did methods that accept any number of arguments, written with three dots. Inside the method they arrive as an array.

```java
static int totalKilos(int... kilos) {
    int total = 0;
    for (int k : kilos) total += k;
    return total;
}

System.out.println(totalKilos(4, 7, 31) + " " + totalKilos());
```

```text
42 0
```

## Labels for tools

Annotations are labels that start with an at sign. On its own, a label does nothing at all. Something has to read it.

The compiler reads `@Override`, and complains if you misspelt the method that you meant to replace. A testing tool reads `@Test`. Spring reads its own labels to decide which objects to create and connect. When an annotation seems like magic, ask who's reading it, and when. The magic usually goes away.

## Explain it in your own words

<details class="fm-q"><summary>Why use an enum and not constants?</summary><div><p>The compiler refuses any value that isn’t on the list, and each value can carry its own data and rules.</p></div></details>
<details class="fm-q"><summary>When does unboxing fail?</summary><div><p>When the box is null. The <code>NullPointerException</code> appears on the line where the value was needed as a plain number.</p></div></details>
<details class="fm-q"><summary>What does an annotation do by itself?</summary><div><p>Nothing. It’s a label. The compiler, a build tool or a framework reads it and acts on it.</p></div></details>
