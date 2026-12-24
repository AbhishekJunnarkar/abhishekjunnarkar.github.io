---
title: "Java Sequenced Collections: Why Did It Take 25 Years to Ask for the Last Item?"
subtitle: "First, last and reversed, plus the quiet changes of Java 18 to 21."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 21
description: "What sequenced collections add in Java 21, how reversed views work, why UTF-8 became the default in Java 18, and what the one-line web server is for."
full_text: true
hook: >-
  Java got its lists in 1998. To read the last item, you asked for the size, took away one, and hoped that the list wasn't empty. In 2023, Java added a method called "getLast". People cheered. They really did.
questions:
  - "What do all the ordered collections now have in common?"
  - "What does \"reversed\" give you, a copy or a view?"
  - "What changed quietly in Java 18?"
burning: "Why did it take twenty-five years to ask for the last item?"
plot: >-
  Not every change is a headline. This piece is about small things from Java 18 to 21 that you'll use far more often than the famous ones.
climax: >-
  **Because nobody owned the question.** Lists, sorted sets and linked maps all had an order, but no interface said so. Each had its own way to reach the end, or none. The method was easy. Finding the right place to put it took a quarter of a century.
---

## One idea, five spellings

Suppose that you want the last item of an ordered collection. Before Java 21 it depended on which one you had. A list needed its size minus one. A `Deque` had `getLast`. A `SortedSet` had `last`. A `LinkedHashSet` had no way at all, except to walk through everything to the end.

Java 21 adds an interface called `SequencedCollection`, for anything with a first and a last. The old collections all fit under it.

```java
var stops = new ArrayList<>(List.of("Pune", "Agra", "Delhi"));
System.out.println(stops.getFirst() + " to " + stops.getLast());

var seen = new LinkedHashSet<>(stops);
System.out.println(seen.getLast());

var days = new LinkedHashMap<String, Integer>();
days.put("Pune", 1);
days.put("Delhi", 3);
System.out.println(days.firstEntry() + " " + days.lastEntry());
```

```text
Pune to Delhi
Delhi
Pune=1 Delhi=3
```

There are matching methods to add and to remove at each end. An empty collection throws `NoSuchElementException`, which says what's wrong more clearly than an index of minus one ever did.

## Reversed is a mirror

The method `reversed` gives you the collection back to front. It doesn't copy anything. It's a mirror, and what you do in the mirror happens in the room.

```java
System.out.println(stops.reversed());

var mirror = stops.reversed();
mirror.addFirst("Jaipur");
System.out.println(stops);
```

```text
[Delhi, Agra, Pune]
[Pune, Agra, Delhi, Jaipur]
```

We added to the front of the mirror, and the new stop appeared at the end of the real list. If you want a separate list, make a copy with `new ArrayList<>(stops.reversed())`.

It also makes it easy to walk backwards.

```java
for (var stop : stops.reversed()) {
    System.out.print(stop + " ");
}
System.out.println();
```

```text
Jaipur Delhi Agra Pune 
```

## One alphabet for everybody

This change came in Java 18, and it fixed bugs that nobody could reproduce. When Java turned bytes into text and you didn't say how, it used the habit of the machine. A file written on a Mac could turn into nonsense on a Windows server. The code was the same, and it passed its tests on both.

Since Java 18 the default is UTF-8 everywhere.

```java
System.out.println(java.nio.charset.Charset.defaultCharset());
byte[] bytes = "₹95".getBytes();
System.out.println(bytes.length + " bytes for 3 characters");
```

```text
UTF-8
5 bytes for 3 characters
```

The rupee sign takes three bytes, and each digit takes one. If you're moving an old Windows system to a newer Java, check the files it has already written. They may be in the old alphabet, and now you'll have to name it when you read them.

## A web server in one line

Java 18 also added a small web server for the command line. Type this in a folder, and the folder is on your own machine's port 8000.

```shell
jwebserver
```

It serves files and does nothing else. It's meant for trying things out and for tests, not for customers.

## Still in the workshop

Java 21 also shipped some features as previews. Unnamed patterns let you write an underscore for a part that you don't need. A simpler main method lets a beginner's first program be three lines. Structured concurrency treats a group of threads as one task, so that if one fails, the others are stopped. Scoped values are a safer relative of the thread-local.

The first two were finished in later versions, after 21. String templates, also a preview in 21, were withdrawn. That's what a preview is for, and it's a good reason to keep previews out of code that has to last.

## Explain it in your own words

<details class="fm-q"><summary>Which collections are sequenced?</summary><div><p>Those with a defined order, such as <code>List</code>, <code>Deque</code>, <code>LinkedHashSet</code>, <code>LinkedHashMap</code> and the sorted ones. <code>HashSet</code> and <code>HashMap</code> aren’t.</p></div></details>
<details class="fm-q"><summary>Does <code>reversed</code> copy the collection?</summary><div><p>No. It’s a view, so changes go through to the original. Make a copy if you need one.</p></div></details>
<details class="fm-q"><summary>What changed about text in Java 18?</summary><div><p>UTF-8 became the default on every system, so a program that doesn’t name a character set now behaves the same everywhere.</p></div></details>
