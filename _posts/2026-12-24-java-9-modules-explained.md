---
title: "Java 9 Modules: Why Can’t You See a Class That’s Right There?"
subtitle: "The module system, unchangeable collections, and JShell."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 9
description: "What the Java module system does, how requires and exports work, what classpath trouble it solves, and the smaller Java 9 features people use daily."
full_text: true
hook: >-
  The class is public. It's in the right package. You can see it in the library with your own eyes. Java 9 says that you may not use it.
questions:
  - "What was wrong with the classpath?"
  - "What do \"requires\" and \"exports\" mean?"
  - "What did most people actually use from Java 9?"
burning: "If a class is public, who decided that you can’t have it?"
plot: >-
  Java 9 came in September 2017, after years of argument about one feature. Modules split Java itself into labelled parts and gave every library a front door. Many teams never write one, and all of them feel the effects.
climax: >-
  **The author of the module.** Before Java 9, public meant public to the world. Now it means public to those the module opens its door to. If the author didn't export the package, it was never meant for you, however plainly you can see it.
---

## One long shelf

Before Java 9, a program found its classes on the classpath. That's one long shelf with every library poured onto it. If two libraries brought different versions of the same class, the first one on the shelf won, without a word. If something was missing, you found out when a user pressed the button.

There was another problem. A library often has internal classes in a package named something like "internal". They had to be public so that the library's own packages could share them. That made them public to everybody, and of course people used them.

## A front door


```plaintext
module parcels.tracking {
    exports parcels.tracking.api;
}

module parcels.shop {
    requires parcels.tracking;
}
```

The tracking module exports its api package. It also has an internal package, which it doesn't mention. The shop requires the tracking module, and can use the api. If the shop reaches for the internal package, the compiler stops it with this message.

```plaintext
error: package parcels.tracking.internal is not visible
  (package parcels.tracking.internal is declared in module
   parcels.tracking, which does not export it)
```

And if the tracking module isn't there at all, the program refuses to start. You get the bad news at breakfast, not when the user presses the button.

There's one more word to know. Frameworks such as Spring look inside your classes by reflection. `opens` allows that for a package while the program runs, without letting other code compile against it.

## Java took its own medicine

The JDK itself is now a set of modules. The core is called `java.base`, and everything gets that without asking. Database access is in `java.sql`, and the HTTP client is in `java.net.http`.

You can ask a class where it lives.

```java
System.out.println(String.class.getModule().getName());
System.out.println(java.sql.Connection.class.getModule().getName());
```

```text
java.base
java.sql
```

Because the parts are labelled, a tool called `jlink` can build a small Java that holds only the modules your program needs. That's handy for containers.

It also meant that Java's own internals could be locked. That took several versions, and it's the reason why some old libraries stopped working. The last piece in this set comes back to it.

## Do you need to write one?

Often, no. If you don't write a module description, your code runs on the old classpath much as before, in what's called the unnamed module. Modules earn their keep in libraries, and in big systems where you want the walls between parts to be real. For a single small service, your build tool and package-private classes usually do enough.

## The parts everybody used

The small features of Java 9 reached far more people. First, short ways to make collections that can't be changed.

```java
List<String> cities = List.of("Pune", "Delhi");
Map<String, Integer> days = Map.of("Pune", 1);
try {
    cities.add("Agra");
} catch (UnsupportedOperationException e) {
    System.out.println("this list is finished");
}
System.out.println(days.get("Pune"));
```

```text
this list is finished
1
```

They also refuse nulls, and a `Map.of` or a `Set.of` doesn't promise any order. Don't let a test depend on it.

It's worth knowing how they differ from the older `Collections.unmodifiableList`. That one is only a window onto a list that somebody else can still change.

```java
List<String> original = new ArrayList<>(List.of("Pune"));
List<String> window = Collections.unmodifiableList(original);
original.add("Delhi");
System.out.println(window);
```

```text
[Pune, Delhi]
```

We were shown a list that can't be changed, and it changed.

Second, streams and Optional gained a few steps. `takeWhile` stops at the first item that doesn't fit, which suits sorted data.

```java
System.out.println(Stream.of(2, 4, 7, 31, 5).takeWhile(k -> k < 10).collect(Collectors.toList()));
System.out.println(Stream.of(2, 4, 7, 31, 5).filter(k -> k < 10).collect(Collectors.toList()));
```

```text
[2, 4, 7]
[2, 4, 7, 5]
```

Third, **JShell**. Type `jshell` in a terminal and you can try a line of Java without a class, a main method or a file. For learning, that may be the best thing in the release.

## Explain it in your own words

<details class="fm-q"><summary>What’s the difference between <code>requires</code> and <code>exports</code>?</summary><div><p><code>requires</code> names a module that yours depends on. <code>exports</code> names a package of yours that other modules may use.</p></div></details>
<details class="fm-q"><summary>What does <code>opens</code> do?</summary><div><p>It lets other code look into a package by reflection while the program runs, without letting it compile against the package.</p></div></details>
<details class="fm-q"><summary>How does <code>List.of</code> differ from <code>Collections.unmodifiableList</code>?</summary><div><p><code>List.of</code> makes a list that nobody can change. The older method gives a read-only view of a list that its owner can still change.</p></div></details>
