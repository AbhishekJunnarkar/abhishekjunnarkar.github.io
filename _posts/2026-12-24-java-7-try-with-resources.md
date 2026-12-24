---
title: "Java 7 Try-With-Resources: Who Closes the Door When Everything Fails?"
subtitle: "Closing things properly, and the other small repairs of Java 6 and 7."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 8
description: "How try-with-resources closes files in the right order and keeps every error, plus the diamond, strings in switch, multi-catch and the newer file API."
full_text: true
hook: >-
  The delivery run fails halfway. The program tries to close the file, and the closing fails too. Now there are two errors and room for one message. For years, Java reported the wrong one.
questions:
  - "In what order are things closed?"
  - "What else did Java 7 tidy up?"
  - "Why was Java 6 so quiet?"
burning: "When two things fail at once, which error do you see?"
plot: >-
  Java 6 came in December 2006 and changed almost nothing in the language. Java 7 took until July 2011, and fixed a handful of daily annoyances. The best of them is about closing doors.
climax: >-
  **The first one, with the second attached to it.** The error from your work is thrown, and the error from closing travels along as a suppressed exception. The old way threw away the first and showed you the second, so you'd spend an evening repairing the door and never learn about the fire.
---

## The old way


It was easy to get wrong. You had to check for null, close things in the right order, and catch the errors from closing itself. Most code forgot at least one of those.

## The new way

In Java 7 you open the thing in round brackets after the word `try`. Java closes it for you when the block ends, for any reason. Anything can take part if it implements `AutoCloseable`, which has one method.

Here's a door that tells us what it's doing.

```java
static class Door implements AutoCloseable {
    final String name;
    Door(String name) { this.name = name; System.out.println("open " + name); }
    @Override public void close() { System.out.println("close " + name); }
}

try (Door depot = new Door("depot"); Door van = new Door("van")) {
    System.out.println("loading");
}
```

```text
open depot
open van
loading
close van
close depot
```

The last one opened is the first one closed. That's the order you'd want, because the later thing often depends on the earlier one. You close the van before you lock the depot.

## Two failures at once

Now let the work fail, and let the closing fail as well.

```java
static class StuckDoor implements AutoCloseable {
    @Override public void close() { throw new IllegalStateException("door is stuck"); }
}

try (StuckDoor door = new StuckDoor()) {
    throw new RuntimeException("van has broken down");
} catch (RuntimeException e) {
    System.out.println("caught: " + e.getMessage());
    for (Throwable extra : e.getSuppressed()) {
        System.out.println("also: " + extra.getMessage());
    }
}
```

```text
caught: van has broken down
also: door is stuck
```

Both facts survive. In a stack trace, the second appears under the word "Suppressed".

## Files, the newer way

Java 7 also brought a new way to work with files, in the package java.nio.file. The old `File` class often said only true or false when something went wrong. The new `Files` methods throw an error that says what happened and to which file.

```java
Path list = Files.createTempFile("parcels", ".txt");
Files.write(list, Arrays.asList("PX-104 Pune", "PX-105 Delhi"));

try (BufferedReader in = Files.newBufferedReader(list)) {
    String line;
    while ((line = in.readLine()) != null) System.out.println(line);
}
Files.delete(list);
System.out.println(Files.exists(list));
```

```text
PX-104 Pune
PX-105 Delhi
false
```

If you try to read that file now, you get a `NoSuchFileException`. The name alone tells you more than "false" ever did.

## The small repairs

Four little things came in the same release, and you've seen some of them already.

The **diamond** saves you from writing the type twice, so the right-hand side needs only empty angle brackets. A **switch** can use strings. One **catch** can name several exceptions, with a bar between them. And long numbers can have **underscores**, so that a million looks like a million.

```java
static int daysTo(String city) {
    switch (city) {
        case "Pune":
        case "Mumbai":
            return 1;
        default:
            return 3;
    }
}

int insured = 1_000_000;
for (String text : new String[] {"12", "twelve", null}) {
    try {
        System.out.println(insured / Integer.parseInt(text.trim()));
    } catch (NumberFormatException | NullPointerException e) {
        System.out.println("skipped: " + e.getClass().getSimpleName());
    }
}
System.out.println(daysTo("Pune") + " " + daysTo("Agra"));
```

```text
83333
skipped: NumberFormatException
skipped: NullPointerException
1 3
```

Pune has no code of its own. It falls through to the line below, which here is what we want. Forgetting a `break` makes the same thing happen when we don't want it. Java 14 brings a switch that can't do that.

Java 7 also added fork/join, a pool of threads for work that splits into halves. Few people use it directly. Many use it without knowing, because parallel streams run on it.

## And Java 6?

It let programs call the compiler from code, run scripting languages, and connect to databases with less set-up. Above all it was faster. For the language itself, it was a rest between two climbs.

## Explain it in your own words

<details class="fm-q"><summary>In what order does try-with-resources close things?</summary><div><p>In the reverse of the order in which they were opened.</p></div></details>
<details class="fm-q"><summary>What is a suppressed exception?</summary><div><p>An error thrown while closing, after the main work had already failed. It’s attached to the main error and not lost.</p></div></details>
<details class="fm-q"><summary>What must a class do to be used in try-with-resources?</summary><div><p>Implement <code>AutoCloseable</code>, which means having a <code>close</code> method.</p></div></details>
