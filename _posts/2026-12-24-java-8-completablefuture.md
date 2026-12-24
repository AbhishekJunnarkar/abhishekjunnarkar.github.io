---
title: "Java CompletableFuture: Can You Order Three Things and Wait Only Once?"
subtitle: "Work that carries on without you, from Java 8."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 8
description: "How CompletableFuture runs slow calls side by side, joins their answers, and handles failure and timeouts, with a price check across three carriers."
full_text: true
hook: >-
  Three carriers can deliver the parcel. Each takes a third of a second to quote a price. Ask them one after another, and the customer waits a whole second. Ask them together, and somebody must collect the answers.
questions:
  - "What was missing from the Future in Java 5?"
  - "How do you join several answers into one?"
  - "What happens to an error on a thread that nobody is watching?"
burning: "What should you do when one of the three never answers?"
plot: >-
  Java 5 gave us a receipt for work in progress. Java 8 gave us a receipt with instructions written on it: when this is ready, do that. We'll use it to find the best price.
climax: >-
  **Decide before you ask.** Give every call a time limit and a fallback, so that the slowest carrier can't set the speed of your shop. Two good prices now are worth more than three prices too late.
---

## The trouble with the old receipt



```java
ExecutorService pool = Executors.newFixedThreadPool(4);

CompletableFuture<String> label = CompletableFuture
    .supplyAsync(() -> 4 + 7, pool)
    .thenApply(kilos -> kilos + " kg")
    .thenApply(text -> "Total: " + text);
System.out.println(label.join());
```

```text
Total: 11 kg
```

`supplyAsync` starts the work on the pool. `thenApply` is like `map` on a stream: when the value is ready, change it. `join` waits for the end, and we use it once, at the very edge of the program.

## Three carriers at once

Each carrier here is a pretend one. It sleeps for three hundred milliseconds, as a slow network would, and returns a price.

```java
static int quote(String carrier, int rupees) {
    try { Thread.sleep(300); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    return rupees;
}

long start = System.nanoTime();
CompletableFuture<Integer> fast = CompletableFuture.supplyAsync(() -> quote("Fast Van", 180), pool);
CompletableFuture<Integer> slow = CompletableFuture.supplyAsync(() -> quote("Slow Train", 95), pool);
CompletableFuture<Integer> bike = CompletableFuture.supplyAsync(() -> quote("City Bike", 120), pool);

CompletableFuture<Integer> best = CompletableFuture.allOf(fast, slow, bike)
    .thenApply(done -> Math.min(fast.join(), Math.min(slow.join(), bike.join())));
System.out.println("best price: " + best.join());
long millis = (System.nanoTime() - start) / 1_000_000;
System.out.println("quicker than one by one: " + (millis < 900));
```

```text
best price: 95
quicker than one by one: true
```

Start all of them first, and only then wait. That order is the whole trick. A common slip is to start one and join it before starting the next, which puts you back in the slow queue with fancier words.

`allOf` finishes when every one is done. It doesn't carry their values, so we ask each one, and by then `join` returns at once. For just two, `thenCombine` is neater, because it hands you both answers.

```java
System.out.println(fast.thenCombine(bike, (a, b) -> Math.abs(a - b)).join());
```

```text
60
```

If the next step is itself slow and returns a future of its own, use `thenCompose`. It's the `flatMap` of this family, and it saves you from a future inside a future.

## When a carrier fails

An error on another thread doesn't print itself. If nobody asks, nobody knows. So every chain needs an ending for bad news. `exceptionally` supplies a value in place of the error.

```java
CompletableFuture<Integer> broken = CompletableFuture.supplyAsync(() -> {
    if (true) throw new IllegalStateException("carrier is closed");
    return 100;
}, pool);

int price = broken.exceptionally(error -> {
    System.out.println("no quote: " + error.getCause().getMessage());
    return Integer.MAX_VALUE;
}).join();
System.out.println(price == Integer.MAX_VALUE);
pool.shutdown();
```

```text
no quote: carrier is closed
true
```

The real error is the cause, because the machinery wraps it in a `CompletionException`. Look at how the fallback was chosen. A missing price becomes the largest possible number, so it can never win the comparison by accident. If we'd returned zero, the closed carrier would have won every time.

Java 9 later added `orTimeout`, which fails a call that takes too long, and `completeOnTimeout`, which gives a stand-in value.

## Which threads do the work?

We passed our own pool every time. If you leave it out, the work goes to a pool that the whole program shares, including its parallel streams. It has about as many threads as the machine has cores. A few slow network calls can fill it, and then unrelated parts of the program stand still. For anything that waits, bring your own pool.

This style is powerful, and it's also hard to read and harder to debug, because the stack trace no longer tells the story in order. Remember that feeling. It's the reason for virtual threads in Java 21.

## Explain it in your own words

<details class="fm-q"><summary>What’s the difference between <code>thenApply</code> and <code>thenCompose</code>?</summary><div><p><code>thenApply</code> changes the value with an ordinary function. <code>thenCompose</code> is for a step that returns another future, and keeps the result flat.</p></div></details>
<details class="fm-q"><summary>Why pass your own executor?</summary><div><p>The default pool is small and shared by the whole program. Slow calls in it can hold up work that has nothing to do with you.</p></div></details>
<details class="fm-q"><summary>Where does an exception go in a chain?</summary><div><p>It skips the normal steps and travels to the next <code>exceptionally</code> or <code>handle</code>. If there’s none, it appears wrapped when you call <code>join</code>.</p></div></details>
