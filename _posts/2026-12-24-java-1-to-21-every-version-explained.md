---
title: "Java 1 to 21: What Did Each Version Really Change?"
subtitle: "Twenty-one versions and twenty-seven years, in one sitting."
date: 2026-12-24
minutes: 5
series: java-one-version-at-a-time
tags: ["Java"]
java: 21
description: "What each Java release from 1.0 to 21 added, which ones matter most, and the same small task written the 2002, 2014 and 2023 way."
full_text: true
hook: >-
  A program compiled in 1996 can often still run today. Yet put a page of Java from then beside a page from Java 21, and you might not guess that they're the same language.
questions:
  - "Which versions changed how people write Java?"
  - "What is a long-term support release?"
  - "How different does the same task look across twenty years?"
burning: "If the old code still runs, what was all that change for?"
plot: >-
  This is the map for the whole set. It gives each version its headline, then solves one small task three times, in three different decades. The other pieces take the big moments one at a time.
climax: >-
  **To let you say less and be sure of more.** Each good release moved a chore from the programmer to the compiler or the runtime: checking types, closing files, writing equality, waiting for the network. The code got shorter because Java took the promises over.
---

## Five eras

It's easier to remember five eras than twenty-one numbers.

The first era is **the foundation**, from Java 1 to 1.4. It gave the world a virtual machine, garbage collection, and later the collections that everybody still uses.

The second is **the type system grows up**. Java 5 brought generics, enums, annotations and a proper toolkit for threads. Java 6 polished, and Java 7 tidied the small daily annoyances.

The third era is one release. **Java 8** brought lambdas and streams, and changed how a line of Java reads.

The fourth is **the clean-up**, from Java 9 to 17. The platform was split into modules, releases began to arrive every six months, and records, text blocks and sealed classes removed a lot of typing.

The fifth is **Java 21**, where virtual threads made waiting cheap, and pattern matching joined the earlier pieces together.

## Every version, one line each

| Version | Released | The headline |
|---|---|---|
| 1.0 | January 1996 | The language, the virtual machine, garbage collection |
| 1.1 | February 1997 | Inner classes, reflection, database access with JDBC |
| 1.2 | December 1998 | The Collections framework, Swing |
| 1.3 | May 2000 | The HotSpot virtual machine as standard |
| 1.4 | February 2002 | Exception chaining, regular expressions, NIO, assertions |
| 5 | September 2004 | Generics, enums, annotations, autoboxing, java.util.concurrent |
| 6 | December 2006 | Compiler API, scripting, faster runtime |
| 7 | July 2011 | Try-with-resources, diamond, strings in switch, NIO.2 |
| **8 (LTS)** | March 2014 | Lambdas, streams, Optional, java.time, CompletableFuture |
| 9 | September 2017 | Modules, JShell, List.of, G1 as the default collector |
| 10 | March 2018 | `var` for local variables |
| **11 (LTS)** | September 2018 | Standard HTTP client, run a source file directly |
| 12 | March 2019 | Switch expressions, first preview |
| 13 | September 2019 | Text blocks, first preview |
| 14 | March 2020 | Switch expressions final, helpful null pointer messages |
| 15 | September 2020 | Text blocks final, ZGC ready for production |
| 16 | March 2021 | Records, pattern matching for `instanceof` |
| **17 (LTS)** | September 2021 | Sealed classes, JDK internals locked |
| 18 | March 2022 | UTF-8 by default, a simple web server |
| 19 | September 2022 | Virtual threads, first preview |
| 20 | March 2023 | Second preview of virtual threads, more pattern previews |
| **21 (LTS)** | September 2023 | Virtual threads, pattern matching for switch, record patterns, sequenced collections |

LTS means long-term support. Those are the versions that vendors promise to patch for years, so most companies move from one to the next: 8, 11, 17, 21. The ones in between are real, finished releases, but each is replaced after six months. Java hasn't stopped at 21 either. Java 25 is the newest LTS, and this set ends at 21.


## One task, 2002


```java
List cities = new ArrayList();
cities.add("Pune");
cities.add("Delhi");
cities.add("Pune");

Map counts = new TreeMap();
for (Iterator it = cities.iterator(); it.hasNext();) {
    String city = (String) it.next();
    Integer old = (Integer) counts.get(city);
    counts.put(city, old == null ? new Integer(1) : new Integer(old.intValue() + 1));
}
System.out.println(counts);
```

```text
{Delhi=1, Pune=2}
```

It still compiles on Java 21, with warnings. Look at how much of it isn't about parcels. There are casts, because a list held anything at all. The numbers are wrapped by hand. The loop is mostly machinery.

## The same task, 2014

Java 5 gave the list a type and hid the wrapping. Java 8 then let us describe the result instead of the steps.

```java
List<String> towns = Arrays.asList("Pune", "Delhi", "Pune");

Map<String, Long> perTown = towns.stream()
    .collect(Collectors.groupingBy(Function.identity(), TreeMap::new, Collectors.counting()));
System.out.println(perTown);
```

```text
{Delhi=1, Pune=2}
```

Group the towns by themselves, keep them in a sorted map, and count each group. The loop has gone, and so have the casts.

## And in 2023

By Java 21 the parcel can be a real thing with one line of code, and a report can use the shape of the data directly.

```java
record Parcel(String code, String city, int kilos) {}

static String label(Object item) {
    return switch (item) {
        case Parcel(var code, var city, var kilos) when kilos > 20 -> code + " to " + city + ", two people";
        case Parcel(var code, var city, var kilos) -> code + " to " + city;
        default -> "not a parcel";
    };
}

for (var p : List.of(new Parcel("PX-1", "Pune", 4), new Parcel("PX-2", "Delhi", 31))) {
    System.out.println(label(p));
}
```

```text
PX-1 to Pune
PX-2 to Delhi, two people
```

The record wrote its own constructor, equality and printing. The switch checked the type, took the parcel apart and tested the weight, all in one line per case.

## How to read this set

The pieces go in order of version, and each stands alone. All the code has been run on Java 21. Where a piece is about an older version, the code was compiled for that version, or for Java 8 where the version is older than that, because 8 is as far back as today's compiler goes. You can paste most snippets straight into `jshell`, the interactive prompt that comes with Java. If a line begins with a dot, join it to the line above first.

## Explain it in your own words

<details class="fm-q"><summary>Which four versions are worth remembering first?</summary><div><p>5 for generics and concurrency tools, 8 for lambdas and streams, 17 for records and sealed classes as a stable base, and 21 for virtual threads and pattern matching.</p></div></details>
<details class="fm-q"><summary>What does LTS change for a company?</summary><div><p>It doesn’t add features. It means security fixes for years, so a team can stay on that version without upgrading every six months.</p></div></details>
<details class="fm-q"><summary>What is a preview feature?</summary><div><p>A finished-looking feature that is switched off by default. It can still change or disappear, so it shouldn’t carry production code.</p></div></details>
