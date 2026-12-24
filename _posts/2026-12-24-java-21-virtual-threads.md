---
title: "Java Virtual Threads: How Can Ten Thousand Threads Share a Handful of Workers?"
subtitle: "Waiting becomes cheap, in Java 21."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 21
description: "What virtual threads are, when they help and when they don’t, why you shouldn’t pool them, and how to protect a database from ten thousand callers."
full_text: true
hook: >-
  The server is slow, and the processor is almost idle. Two hundred threads are busy doing one thing: waiting for a database. The next customer can't come in, because every seat is taken by somebody who's asleep.
questions:
  - "What’s the difference between a virtual thread and an ordinary one?"
  - "Why should you never put them in a pool?"
  - "What can go wrong when waiting is free?"
burning: "If virtual threads don’t run anything faster, why does everything get quicker?"
plot: >-
  Virtual threads became final in Java 21, in September 2023. They change almost nothing about the code you write, and nearly everything about how many of it can run at once.
climax: >-
  **Because the program was never working. It was waiting.** A virtual thread gives up its seat while it waits, so somebody else can sit down. No single request got faster. The queue outside the door simply went away.
---

## Expensive chairs

An ordinary Java thread is a thread of the operating system. It reserves a good deal of memory for itself, and a machine can manage only some thousands of them. So servers keep a pool of, say, two hundred. When all of them are waiting for something slow, the next request has to queue, even though the processor has nothing to do.

There were ways round it. The chains of futures from Java 8 are one. They work, but the code is cut into little pieces, and the stack trace no longer tells you who asked for what.


## Ten thousand at once

Each of these jobs sleeps for a tenth of a second. One after another, they'd take more than a quarter of an hour.

```java
var done = new java.util.concurrent.atomic.AtomicInteger();
long start = System.nanoTime();

try (var office = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 10_000; i++) {
        office.submit(() -> {
            Thread.sleep(100);
            return done.incrementAndGet();
        });
    }
}
long seconds = (System.nanoTime() - start) / 1_000_000_000;
System.out.println(done.get() + " jobs, under ten seconds: " + (seconds < 10));
```

```text
10000 jobs, under ten seconds: true
```

The executor makes a new virtual thread for every job. Closing it, at the end of the `try` block, waits for all of them to finish. That's try-with-resources from Java 7, doing a new job.

## Don't pool them

We pool things that are scarce and expensive to make. Virtual threads are neither. Make one for each task, let it finish, and forget it. A pool of virtual threads brings back the very limit that you were trying to remove.

But the pool was doing a second job, and nobody noticed. With two hundred threads, there could never be more than two hundred calls to the database at once. Now ten thousand may arrive together. The database hasn't changed, and it won't thank you.

So set the limit where it belongs, with a `Semaphore`. It's a bowl of tickets. Take one before the call, and put it back afterwards.

```java
var tickets = new Semaphore(10);
var inside = new java.util.concurrent.atomic.AtomicInteger();
var busiest = new java.util.concurrent.atomic.AtomicInteger();

try (var office = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 200; i++) {
        office.submit(() -> {
            tickets.acquire();
            try {
                busiest.accumulateAndGet(inside.incrementAndGet(), Math::max);
                Thread.sleep(5);
                return inside.decrementAndGet();
            } finally {
                tickets.release();
            }
        });
    }
}
System.out.println("never more than ten: " + (busiest.get() <= 10));
```

```text
never more than ten: true
```


## Where they don't help

If the work is computing, such as resizing pictures or adding up millions of numbers, a virtual thread gives you nothing. There are still only as many cores as before. Use an ordinary pool of about that size.

Two more things to check before you switch. In Java 21, a virtual thread that waits inside a `synchronized` block holds on to its carrier. That's called pinning. If it happens often and for long, you run out of carriers. Using a `ReentrantLock` around the slow call avoids it. Java 24 removed most of this problem, so it matters mainly on 21.

And be careful with `ThreadLocal`. People used it to keep one expensive object per thread, which made sense with two hundred threads. With a hundred thousand, it's a hundred thousand expensive objects.

## Making one by hand

There's little to learn, because it's the same `Thread` class.

```java
Thread t = Thread.ofVirtual().name("van-12").start(() ->
    System.out.println(Thread.currentThread().getName() + " virtual: " + Thread.currentThread().isVirtual()));
t.join();
```

```text
van-12 virtual: true
```

In Spring Boot, from version 3.2 on Java 21, one setting makes the web server use a virtual thread for each request. Plain code that waits, one line after another, is good enough again. That may be the nicest part.

## Explain it in your own words

<details class="fm-q"><summary>When do virtual threads help?</summary><div><p>When there are many tasks that spend most of their time waiting, such as calls to databases and other services. They don’t help with pure computing.</p></div></details>
<details class="fm-q"><summary>Why shouldn’t you pool them?</summary><div><p>They’re cheap to make, so there’s nothing to save. If you need a limit on something, such as database calls, use a semaphore.</p></div></details>
<details class="fm-q"><summary>What is pinning?</summary><div><p>In Java 21, a virtual thread that waits inside a <code>synchronized</code> block keeps its carrier thread busy. A <code>ReentrantLock</code> avoids it, and Java 24 removed most of the problem.</p></div></details>
