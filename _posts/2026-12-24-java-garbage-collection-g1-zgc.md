---
title: "Java Garbage Collection: If Java Cleans Up, How Can It Still Leak?"
subtitle: "Generations, pauses and collectors, from Java 1 to Java 21."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 21
description: "How garbage collection works, how G1 and ZGC differ, what changed between Java 8 and 21, and how a Java program can still run out of memory."
full_text: true
hook: >-
  Java promised that you'd never free memory by hand. Yet every few days, the tracking service slows down, stops, and dies with "out of memory". Restarting it helps, for a few days. The collector has been working perfectly all along.
questions:
  - "How does Java know that an object is rubbish?"
  - "Why does the program sometimes stand still?"
  - "Which collector should you choose?"
burning: "If Java cleans up after you, how can it still leak?"
plot: >-
  The garbage collector has been there since Java 1, and it has been replaced several times under the same roof. This piece crosses versions, because the story does.
climax: >-
  **Because it removes what you can't reach, not what you don't need.** If a forgotten map still holds a parcel from last March, the collector has to believe that you want it. A leak in Java isn't lost memory. It's memory that somebody is still holding, and has forgotten about.
---

## What counts as rubbish

The collector doesn't look for rubbish. It looks for what's alive. It starts from the places that a program can always reach, such as the variables of running methods and the static fields. From there it follows every reference. Whatever it can't reach is free space.

So two objects that point only to each other are rubbish too. Nobody else can reach them, and the circle doesn't save them.

## Most things die young

In most programs, nearly every object is needed for a moment and then never again: a piece of text, a row, a small total. A few live for the whole life of the program.

So the heap is divided by age. New objects go into the young area. When it fills, the survivors are moved out, and the rest is wiped in one go. An object that survives several rounds moves to the old area, which is checked less often. Cleaning the young area is quick, because its cost depends on what survives, and very little does.

## The pause

While objects are being moved, the program can't be allowed to use them. So the collector stops everything for a moment. For a report that runs at night, nobody cares. For a payment page, half a second is a long time.

Collectors differ mainly in how they share out that pain.

**Serial** uses one thread and stops the program while it works. It's fine for small programs. **Parallel** also stops the program, but cleans with many threads. It gets the most work done overall, with longer pauses. It was the default on servers in Java 8.

**G1** became the default in Java 9. It cuts the heap into many regions and cleans the ones with the most rubbish first, which is how it got its name, garbage first. You give it a target for the pause, and it tries to keep to it.

**ZGC** does nearly all its work while the program is running. Its pauses are normally shorter than a millisecond, even with a very large heap. It was ready for production in Java 15, and learned about young and old objects in Java 21. In return it uses more processor time and more memory. **Shenandoah**, also ready in 15, has the same aim, though not every vendor includes it.

An older low-pause collector called CMS was removed in Java 14, so start-up scripts that name it need changing.

## Choosing

Start with the default, which is G1 on any normal server, and give the heap a sensible size. Change the collector only when you've measured a problem.

If pauses hurt your users, try ZGC. If you run batch jobs and care only about finishing, try Parallel. In Java 21 the generational form of ZGC has to be asked for.

```shell
java -Xmx2g -Xlog:gc Tracking.java                   # G1, with a log line for each collection
java -XX:MaxRAMPercentage=75 Tracking.java           # sized from the container's memory
java -XX:+UseZGC -XX:+ZGenerational Tracking.java    # Java 21, low pauses
```

In a container, use the percentage. Java looks at the container's limit, and by default takes only a quarter of it for the heap. And leave some room, because threads, compiled code and class information live outside the heap.

That class information once had its own fixed area, called the permanent generation, which filled up at bad moments. Java 8 removed it. The replacement, Metaspace, grows as it's needed.

## Holding on by accident

Here's how the tracking service died. It kept every parcel it had ever looked up, so that the second look-up would be quick. It never let one go.


```java
class RecentParcels extends LinkedHashMap<String, String> {
    private final int most;
    RecentParcels(int most) { super(16, 0.75f, true); this.most = most; }

    @Override protected boolean removeEldestEntry(Map.Entry<String, String> eldest) {
        return size() > most;
    }
}

var recent = new RecentParcels(2);
recent.put("PX-1", "Pune");
recent.put("PX-2", "Delhi");
recent.get("PX-1");
recent.put("PX-3", "Agra");
System.out.println(recent.keySet());
```

```text
[PX-1, PX-3]
```

PX-2 was dropped, not PX-1, because we'd looked at PX-1 more recently. The word `true` in the constructor asks for that order. This small class isn't safe for several threads at once, so a real service would use a caching library, but the idea is the same.

The other usual suspects are a listener that was added and never removed, and a `ThreadLocal` in a pooled thread, which stays as long as the thread does.

## Finding the holder

Don't guess. Start the program with `-XX:+HeapDumpOnOutOfMemoryError`, and it saves a picture of the heap when it dies. Open that in a tool such as Eclipse Memory Analyzer, and ask which object holds the most. It's usually one map with a surprising number of entries.

## Explain it in your own words

<details class="fm-q"><summary>How does Java decide that an object can go?</summary><div><p>It follows references from the running methods and static fields. Anything it can’t reach is free to go, even if two such objects point to each other.</p></div></details>
<details class="fm-q"><summary>What’s the main difference between G1 and ZGC?</summary><div><p>G1 aims for a balance, with short pauses you can tune. ZGC keeps pauses very short by working beside the program, and uses more processor time and memory for it.</p></div></details>
<details class="fm-q"><summary>Name three ways to leak memory in Java.</summary><div><p>A cache without a limit, a listener that’s never removed, and a thread-local value in a thread that’s reused.</p></div></details>
