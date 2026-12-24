---
title: "Java Streams: Why Does Nothing Happen Until the Last Step?"
subtitle: "Lazy pipelines, collectors and knowing when a loop is better."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 8
description: "How Java 8 streams work, why they’re lazy, how to group and count with collectors, and the traps with duplicates, reuse and parallel streams."
full_text: true
hook: >-
  You write four careful steps to filter and transform a list. You run it. Nothing happens. No result, no message, no error. You add one short word at the end, and everything happens at once.
questions:
  - "In what order do the steps really run?"
  - "How do you group, count and total in one go?"
  - "Does a parallel stream make things faster?"
burning: "When is the plain old loop still the better choice?"
plot: >-
  Streams came with Java 8, and use its lambdas on every line. We'll watch one run in slow motion, build the monthly report with collectors, and finish with the traps.
climax: >-
  **When the steps need to know about each other.** If you must stop halfway, change several things at once, or explain to a colleague what happens in the middle, write the loop. A stream is for describing a result. A loop is for telling a story. Pick the one that reads better.
---

## A conveyor belt, not a container


The middle steps, such as `filter` and `map`, only describe the belt. The final step, such as `collect` or `findFirst`, switches it on. Until then, nothing moves. To see it, let each step say what it's doing.

```java
List<String> codes = Arrays.asList("PX-1", "", "PX-2", "PX-3");

Optional<String> found = codes.stream()
    .peek(c -> System.out.println("look at '" + c + "'"))
    .filter(c -> !c.isEmpty())
    .map(c -> c + "/checked")
    .filter(c -> c.startsWith("PX-2"))
    .findFirst();
System.out.println(found.get());
```

```text
look at 'PX-1'
look at ''
look at 'PX-2'
PX-2/checked
```

Two things are worth noticing. Each item goes the whole way through before the next one starts. It isn't one step for everybody, then the next. And PX-3 was never looked at, because the answer had already been found. That's what being lazy buys you.

Use `peek` for watching, as here, and never for real work. Java is allowed to skip it.

## The report

Here are some deliveries, with a city, a weight and a price. The finance team wants totals by city.

```java
static class Delivery {
    final String city; final int kilos; final int rupees;
    Delivery(String city, int kilos, int rupees) { this.city = city; this.kilos = kilos; this.rupees = rupees; }
    String city() { return city; }
    int kilos() { return kilos; }
    int rupees() { return rupees; }
}

List<Delivery> day = Arrays.asList(
    new Delivery("Pune", 4, 120), new Delivery("Delhi", 31, 900),
    new Delivery("Pune", 7, 180), new Delivery("Agra", 2, 90));

Map<String, Integer> income = day.stream()
    .collect(Collectors.groupingBy(Delivery::city, TreeMap::new, Collectors.summingInt(Delivery::rupees)));
System.out.println(income);

Map<Boolean, Long> heavy = day.stream()
    .collect(Collectors.partitioningBy(d -> d.kilos() > 5, Collectors.counting()));
System.out.println(heavy);
```

```text
{Agra=90, Delhi=900, Pune=300}
{false=2, true=2}
```

Read `groupingBy` from left to right. What do we group by? What kind of map do we want? What do we do with each group? The last part is a collector inside a collector, and that's where most of the power is. Swap it, and the same line counts, averages or joins names.

`partitioningBy` is the special case with exactly two groups, yes and no.

When you need several facts about numbers, don't walk through the list three times. Ask once.

```java
IntSummaryStatistics facts = day.stream().mapToInt(Delivery::kilos).summaryStatistics();
System.out.println(facts.getMin() + " to " + facts.getMax() + " kg, average " + facts.getAverage());
```

```text
2 to 31 kg, average 11.0
```

## One item into many

Sometimes each item contains a list. With `map` you'd get a stream of lists. `flatMap` opens each one and pours the contents onto the same belt.

```java
List<List<String>> vans = Arrays.asList(Arrays.asList("PX-1", "PX-2"), Arrays.asList("PX-3"));
System.out.println(vans.stream().flatMap(List::stream).collect(Collectors.joining(", ")));
```

```text
PX-1, PX-2, PX-3
```

## Three traps

**Duplicates in a map.** `toMap` fails if two items have the same key. That's a good thing, because the other choice is to lose one in silence. If you know what should happen, say so in the third argument.

```java
try {
    day.stream().collect(Collectors.toMap(Delivery::city, Delivery::kilos));
} catch (IllegalStateException e) {
    System.out.println("two parcels for one city");
}
System.out.println(new TreeMap<>(day.stream()
    .collect(Collectors.toMap(Delivery::city, Delivery::kilos, Integer::sum))));
```

```text
two parcels for one city
{Agra=2, Delhi=31, Pune=11}
```

**Using a stream twice.** A belt runs once. After the final step, the stream is finished, and touching it again throws an `IllegalStateException`. Keep the list, and make a new stream when you need one.

**Parallel by habit.** Adding `parallel` splits the work between cores. It helps when there's a lot of data, each item needs real computing, and the items don't depend on each other. For small lists the splitting costs more than it saves. And by default every parallel stream in the program shares one pool, so a slow database call inside one can hold up all the others. Measure before you keep it.

## Explain it in your own words

<details class="fm-q"><summary>What’s the difference between an intermediate and a terminal step?</summary><div><p>Intermediate steps such as <code>map</code> describe the work and return a stream. A terminal step such as <code>collect</code> starts it and gives the result.</p></div></details>
<details class="fm-q"><summary>What’s the difference between <code>map</code> and <code>flatMap</code>?</summary><div><p><code>map</code> turns each item into one new item. <code>flatMap</code> turns each item into a stream, and joins all of those into one.</p></div></details>
<details class="fm-q"><summary>When does a parallel stream help?</summary><div><p>With a lot of data, real computing per item, and no shared state. Not for small lists, and not for waiting on a network.</p></div></details>
