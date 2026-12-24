---
title: "Java 8 to 21 Upgrade: Which Step Hurts the Most?"
subtitle: "What breaks, what to check first, and an order that works."
date: 2026-12-24
minutes: 5
series: java-one-version-at-a-time
tags: ["Java"]
java: 21
description: "What breaks when a system moves from Java 8 to 21, which removed parts and locked internals to look for, and a calm order for doing the work."
full_text: true
hook: >-
  The old system runs on Java 8. It works, nobody touches it, and everybody is a little afraid of it. Somebody asks what it would take to move it to 21. The honest answer isn't about your code at all.
questions:
  - "What was removed along the way?"
  - "What does \"strongly encapsulated\" look like when it fails?"
  - "In what order should you do the work?"
burning: "Which step hurts the most?"
plot: >-
  We'll walk from 8 to 11, 17 and 21, see the failures with our own eyes, and end with an order of work. This is general guidance. Your own list will be shorter or longer.
climax: >-
  **The first one.** Going from 8 to 11 is where modules, removed parts and years of old libraries all meet you at once. Once you're there, the later steps are mostly a matter of updating things that somebody else has already fixed. The mountain is at the start, and that's why so many people are still standing at the bottom of it.
---

## Your code is rarely the problem

Java takes great care not to break old code. Most classes written for Java 8 compile on 21 without a change. What breaks is around them: the build tool, the libraries, the start-up flags, and anything that reached into Java's private parts.

Libraries that write bytecode are the usual first failure. Tools for mocking, for generating getters, for proxies and for measuring coverage need to know the format of each new Java version. An old one stops with a message about an unsupported class file version. The cure is to update it, not to change your code.

## Step one: 8 to 11

Three things meet you here.

**Parts that left.** Java 11 removed the modules for XML binding, known as JAXB, for SOAP web services, known as JAX-WS, and for CORBA. If your code imports `javax.xml.bind`, it won't compile, or worse, it fails when it's first used. They're available as ordinary libraries, so add them to your build.

**Version numbers.** Java 8 called itself 1.8. Since Java 9 it's simply 9, 11 or 21. Old scripts that cut the version string into pieces get it wrong.

**Flags.** Some options for memory and garbage collection no longer exist, and Java may refuse to start when it sees one. The setting for the old permanent generation was only ignored with a warning for years, so many scripts still have it. On Java 21 it stops the program from starting.

## Step two: 11 to 17

From Java 9 to 15, code that used reflection to look inside Java's own classes got a warning by default, and carried on. Java 16 refused it by default. In 17 the switch that allowed it everywhere was gone.

This is what it looks like when a library reaches for the private field inside a string.

```java
try {
    var field = String.class.getDeclaredField("value");
    field.setAccessible(true);
    System.out.println("got in");
} catch (java.lang.reflect.InaccessibleObjectException e) {
    System.out.println(e.getMessage().split(":")[1].replaceAll("@.*", "").trim());
}
```

```text
module java.base does not "opens java.lang" to unnamed module
```

The message tells you exactly what's closed. Look for a newer version of the library first. If there isn't one, you can open that one door from the command line.

```shell
java --add-opens java.base/java.lang=ALL-UNNAMED -jar tracking.jar
```

Treat each of these lines as a debt. Write down which library needs it, and remove it when you can.

Also gone by 17 are the Nashorn JavaScript engine, removed in 15, and the CMS garbage collector, removed in 14.

## Step three: 17 to 21

This is the gentle one. Text now defaults to UTF-8, which matters if your servers used something else. And a few very old methods have stopped working. `Thread.stop` still compiles, with a warning, but it no longer stops anything.

```java
var worker = new Thread(() -> {});
try {
    worker.stop();
} catch (UnsupportedOperationException e) {
    System.out.println("stop is no longer supported");
}
```

```text
stop is no longer supported
```

The way to stop a thread is to ask it. Call `interrupt`, and let the thread notice and tidy up.

If you use Spring Boot, there's a separate step to plan. Version 3 needs at least Java 17, and it moves the enterprise packages from `javax` to `jakarta`. That touches many files, though the change in each is only the name. Do it apart from the Java upgrade, so that when something fails you know which one to blame.

## Let the tools look first

The JDK has two tools that read your compiled code and tell you what to expect. `jdeps` finds uses of internal classes and suggests replacements. `jdeprscan` finds methods that are marked for removal.

```shell
jdeps --jdk-internals tracking.jar
jdeprscan --release 21 tracking.jar
```

Run both before anybody estimates anything. An hour with their output is worth more than a week of opinions.

## An order that works

First, make sure that the tests are good enough to trust, while you're still on Java 8. Second, update the build tool and the libraries, as far as they'll go on Java 8. Third, run the unchanged program on the new Java, without compiling it for the new version. Fourth, compile for the new version. Fifth, and only then, start using the new features.

Each step can be released on its own, and undone on its own. That's what makes it calm.

You can go through 11 and 17 one at a time, or straight to 21. The breaking changes are the same either way. Smaller steps make it easier to see which change caused what. One big step means testing everything once. With good tests, I'd go straight there.

And watch the memory and the pauses for a week after each release. The default garbage collector changed from Parallel to G1 in Java 9, so the system will breathe differently, and usually better.

## Is it worth it?

You get security fixes for years to come, a faster runtime without changing any code, and people who are glad to work on it. Virtual threads and records are the visible reward. The bigger one is that the next upgrade will be small.

## Explain it in your own words

<details class="fm-q"><summary>What usually breaks first in a move from Java 8?</summary><div><p>Libraries and build tools that work with bytecode, then the parts that Java 11 removed, such as JAXB. Your own code rarely needs much.</p></div></details>
<details class="fm-q"><summary>What does <code>--add-opens</code> do?</summary><div><p>It lets code look into one named package of a module by reflection. It’s a temporary permission for a library that hasn’t been updated.</p></div></details>
<details class="fm-q"><summary>Why upgrade the libraries before Java itself?</summary><div><p>So that each step changes one thing. When something fails, you know what caused it, and you can go back.</p></div></details>
