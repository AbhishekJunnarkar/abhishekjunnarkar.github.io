---
title: "Java Exceptions: Who Threw Away the Real Error?"
subtitle: "Exception chaining, regular expressions, buffers and assertions, from Java 1.4."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 8
description: "Checked and unchecked exceptions, keeping the cause of a failure, finding patterns in text, and what a buffer does, using tools from Java 1.4."
full_text: true
hook: >-
  The log says "Could not load the delivery plan". It's true, and it's useless. Somewhere below that line another error knew the exact file, line and value. Somebody caught it and wrote a politer one.
questions:
  - "Why does Java force you to handle some errors and not others?"
  - "How do you pass on bad news without losing the detail?"
  - "What does \"flip\" mean on a buffer?"
burning: "Who threw away the real error?"
plot: >-
  Java 1.4 came out in February 2002. It isn't famous, but it added exception chaining, regular expressions, assertions and a new kind of input and output. We'll use the first three to read one messy delivery line.
climax: >-
  **The person who caught it and didn't pass it on.** Usually with good intentions, and usually us. When you wrap an error, hand over the original as the cause. The polite message is for the user. The cause is for whoever is awake at two in the morning.
---

## Two families of trouble

Java divides exceptions into two families. **Checked** exceptions are problems outside your control, such as a missing file. The compiler makes you deal with them: catch them, or declare that you might throw them. **Unchecked** exceptions are usually mistakes in the program, such as a null where a value was needed. You can catch them, but nobody forces you.

There's a third group called errors, such as running out of memory. A program can rarely do anything sensible about those, so leave them alone.


## Keep the cause

Before 1.4, wrapping one exception in another lost the first. From 1.4, every exception can carry a cause. You pass it as the last argument.

```java
static class PlanException extends RuntimeException {
    PlanException(String message, Throwable cause) { super(message, cause); }
}

static int readWeight(String text) {
    try {
        return Integer.parseInt(text);
    } catch (NumberFormatException e) {
        throw new PlanException("Could not load the delivery plan", e);
    }
}

try {
    readWeight("4kg");
} catch (PlanException e) {
    System.out.println(e.getMessage());
    System.out.println("because: " + e.getCause().getMessage());
}
```

```text
Could not load the delivery plan
because: For input string: "4kg"
```

The first line suits a screen. The second line is the one that fixes the problem: the weight was typed as "4kg". In a full stack trace you'll see it after the words "Caused by". When you read a long trace, go to the last "Caused by" first.

The worst habit is an empty catch block. It doesn't handle the error. It hides the evidence.

## Finding the pieces in the text

Regular expressions arrived in the same version. A pattern describes the shape of the text, and round brackets mark the parts that you want to keep. Naming those parts came later, in Java 7, and makes the code far easier to read.

```java
Pattern line = Pattern.compile("(?<code>PX-\\d+)\\s+(?<city>\\w+)\\s+(?<kilos>\\d+)kg");
Matcher m = line.matcher("PX-104  Pune  4kg");

if (m.matches()) {
    System.out.println(m.group("code"));
    System.out.println(m.group("city"));
    System.out.println(readWeight(m.group("kilos")) + 1);
}
```

```text
PX-104
Pune
5
```

The pattern says: a code that starts with PX and a dash, some space, a word, some space, and digits followed by kg. Now the letters are left outside the number, and the weight can be read.

Compile a pattern once and reuse it. Building one is much slower than using it. And note the difference between `matches`, which wants the whole text to fit, and `find`, which looks for the pattern anywhere inside.

## Buffers, and the flip

The new input and output package, called NIO, moved data in blocks instead of a byte at a time. It also let one thread look after many connections, which matters a lot when we reach virtual threads.

Its central idea is the buffer. A buffer is a tray with a marker on it. As you fill it, the marker moves along. To read what you wrote, you must bring the marker back to the start, and remember where the data ended. That's what `flip` does.

```java
java.nio.ByteBuffer tray = java.nio.ByteBuffer.allocate(8);
tray.put((byte) 4).put((byte) 7);
System.out.println("room left to write: " + tray.remaining());
tray.flip();
System.out.println("bytes to read: " + tray.remaining());
System.out.println(tray.get() + tray.get());
```

```text
room left to write: 6
bytes to read: 2
11
```

Forget the flip and you read the empty part of the tray. Most programmers meet buffers only through a library such as Netty, but the flip explains a good many strange bugs.

## Assertions

The word `assert` states something you believe is always true. It's a note to yourself that Java can check. It's switched off unless you start the program with `-ea`, so never use it to check a customer's input, and never put real work inside it.

## Explain it in your own words

<details class="fm-q"><summary>What’s the difference between checked and unchecked exceptions?</summary><div><p>The compiler makes you catch or declare checked ones. Unchecked ones extend <code>RuntimeException</code> and usually point to a mistake in the program.</p></div></details>
<details class="fm-q"><summary>How do you wrap an exception properly?</summary><div><p>Throw the new one with the old one as its cause, so that the full story stays in the stack trace.</p></div></details>
<details class="fm-q"><summary>Why not validate input with <code>assert</code>?</summary><div><p>Assertions are switched off by default, so in production the check wouldn’t happen.</p></div></details>
