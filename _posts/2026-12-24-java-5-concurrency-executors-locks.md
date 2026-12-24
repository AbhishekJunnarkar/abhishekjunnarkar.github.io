---
title: "Java Concurrency: Why Do Two Correct Threads Give a Wrong Answer?"
subtitle: "Executors, atomics, locks and visibility, from Java 5."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 8
description: "Why shared counters lose updates, how executors, atomic types and concurrent maps from Java 5 fix it, what volatile does, and how a deadlock forms."
full_text: true
hook: >-
  Four workers each count ten thousand parcels. The total should be forty thousand. Tonight it says thirty-six thousand and something. Run it again, and it says something else. Every line of the program is correct.
questions:
  - "Why use a pool of threads and not make new ones?"
  - "What does volatile promise, and what doesn’t it?"
  - "How do two locks bring everything to a halt?"
burning: "If every line is right, where do the missing parcels go?"
plot: >-
  Threads were in Java from the start. The good tools for them came in Java 5, in a package called java.util.concurrent, along with clear rules about what one thread can see of another's work.
climax: >-
  **Into the gap inside one line.** Adding one is three steps: read, add, write back. Two threads read the same number, both add one, and both write the same answer. One parcel is gone, and no line was wrong. Only the space between the steps was.
---

## Stop hiring a new person for each job

Making a thread for every small job is like hiring a new person for every parcel. An executor is a team that stays. You hand over the jobs, and whoever is free takes the next one.


```java
ExecutorService team = Executors.newFixedThreadPool(4);
Future<Integer> receipt = team.submit(() -> 4 + 7);
System.out.println("doing something else");
System.out.println(receipt.get());
```

```text
doing something else
11
```

Calling `get` waits until the answer is ready. If the job failed, the exception comes out there, wrapped, with the real one as its cause.

Think about the size of the queue as well. The simple pools accept jobs without limit. If work arrives faster than it's done, the queue grows until the memory runs out. In a real system, build the pool with a limited queue, and decide what happens when it's full.

## Counting without losing

If four threads run `count++` on one shared number, some additions disappear. I haven't printed that output here, because it's different every time, which is exactly the trouble with it.

The simplest repair for one number is an atomic type. It does the read, the addition and the write as one step that can't be interrupted.

```java
java.util.concurrent.atomic.AtomicInteger count = new java.util.concurrent.atomic.AtomicInteger();
List<Callable<Void>> jobs = new ArrayList<>();
for (int w = 0; w < 4; w++) {
    jobs.add(() -> {
        for (int i = 0; i < 10_000; i++) count.incrementAndGet();
        return null;
    });
}
team.invokeAll(jobs);
System.out.println(count.get());
```

```text
40000
```

Forty thousand, every time.

## Counting by city


```java
ConcurrentHashMap<String, Integer> perCity = new ConcurrentHashMap<>();
List<Callable<Void>> scans = new ArrayList<>();
for (String city : Arrays.asList("Pune", "Delhi", "Pune", "Pune")) {
    scans.add(() -> {
        for (int i = 0; i < 1_000; i++) perCity.merge(city, 1, Integer::sum);
        return null;
    });
}
team.invokeAll(scans);
team.shutdown();
System.out.println(new TreeMap<>(perCity));
```

```text
{Delhi=1000, Pune=3000}
```

## When a rule covers two things

Atomics protect one value. If two values must change together, such as money leaving one account and reaching another, you need a lock around both. The word `synchronized` does that. Only one thread at a time can hold the lock of an object, and everybody else waits at the door.

Java 5 added `ReentrantLock`, which does the same with more choices. You can try for a lock and give up after a second. You must then release it yourself, always in a `finally` block.

## Seeing is a separate problem

Each processor core keeps its own quick copies of memory. So one thread can set a flag called `stopped`, and another can go on without noticing. Marking the field `volatile` promises that a write is seen by every thread that reads it afterwards.

It doesn't promise more than that. A volatile counter still loses parcels, because adding one is still three steps. Use volatile for a flag that one thread sets and others read. Use an atomic or a lock when the new value depends on the old one.

## How everything stops

Anil holds the van key and wants the depot key. Meera holds the depot key and wants the van key. Each waits politely for the other, for ever. That's a deadlock.

The cure is dull and works. Decide one order for the locks, and always take them in that order. If everyone takes the van key first, the circle can't form.

## Explain it in your own words

<details class="fm-q"><summary>Why isn’t <code>count++</code> safe between threads?</summary><div><p>It’s a read, an addition and a write. Another thread can come in between them, and one of the updates is lost.</p></div></details>
<details class="fm-q"><summary>What’s the difference between <code>volatile</code> and <code>AtomicInteger</code>?</summary><div><p>Volatile makes the latest write visible to other threads. An atomic also makes a read-and-change happen as one step.</p></div></details>
<details class="fm-q"><summary>How do you prevent a deadlock?</summary><div><p>Always take the locks in the same order, hold them for as short a time as possible, or use a lock that gives up after a time limit.</p></div></details>
