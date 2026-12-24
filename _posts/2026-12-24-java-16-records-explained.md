---
title: "Java Records: Is a Record Really Unchangeable?"
subtitle: "Data in one line, rules at the door, and the gap that people miss. Java 16."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 16
description: "What a Java record writes for you, how to check values in a compact constructor, how records work with instanceof patterns, and where immutability stops."
full_text: true
hook: >-
  Fifty lines for a parcel with three fields. A constructor, three getters, equals, hashCode, toString. Then somebody adds a fourth field and forgets one of the methods. In Java 16, the fifty lines became one.
questions:
  - "What exactly does that one line write for you?"
  - "Where do you put the rules?"
  - "When is a class still the better choice?"
burning: "Is a record really unchangeable?"
plot: >-
  Records became final in Java 16, in March 2021. We'll make one, give it a rule, and then try to change something that's supposed to be fixed.
climax: >-
  **Only one level deep.** The record never lets go of the things it holds. But if one of them is a list, somebody can still change what's in the list. Copy it at the door, and the promise becomes true.
---

## One line

You name the parts, and Java writes the rest.

```java
record Parcel(String code, String city, int kilos) {}

var a = new Parcel("PX-104", "Pune", 4);
var b = new Parcel("PX-104", "Pune", 4);
System.out.println(a);
System.out.println(a.equals(b) + " " + (a.hashCode() == b.hashCode()));
System.out.println(a.city());
```

```text
Parcel[code=PX-104, city=Pune, kilos=4]
true true
Pune
```

That one line gave us a constructor, a method to read each part, equality by value, a matching hash code, and a readable way to print. The methods are called `city`, not `getCity`. The fields are private and final, so there's nothing to set.

Remember the piece on HashMap, where a key with a broken promise lost a parcel. A record keeps that promise for you, which makes it a very good map key.

```java
record Stop(String city, int day) {}

Map<Stop, String> plan = new HashMap<>();
plan.put(new Stop("Pune", 1), "van 12");
System.out.println(plan.get(new Stop("Pune", 1)));
```

```text
van 12
```

It's also the easy way to return two things from a method, without borrowing a map or an array for the job.

## Rules at the door

If a weight must never be negative, the constructor is the place to say so. A record has a short form for this, with no list of parameters. It runs before the fields are filled, so you can check values and tidy them.

```java
record Weight(int grams) {
    public Weight {
        if (grams <= 0) throw new IllegalArgumentException("A weight must be more than zero");
    }

    static Weight ofKilos(double kilos) { return new Weight((int) Math.round(kilos * 1000)); }

    Weight plus(Weight other) { return new Weight(grams + other.grams); }
}

System.out.println(Weight.ofKilos(1.5).plus(new Weight(250)));
try {
    new Weight(-5);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
```

```text
Weight[grams=1750]
A weight must be more than zero
```

Every weight in the program has passed that check, because there's no other way in. And a record can have methods of its own. `plus` doesn't change either weight. It returns a new one.

## Checking and naming in one step

Java 16 also finished a small feature that goes well with this. When you check a type with `instanceof`, you can name the result on the spot. The cast on the next line is gone.

```java
Object item = new Parcel("PX-7", "Agra", 31);
if (item instanceof Parcel p && p.kilos() > 20) {
    System.out.println(p.code() + " needs two people");
}
```

```text
PX-7 needs two people
```

The name `p` exists only where the check has succeeded, so you can't use it by mistake.

## The gap

Now let a record hold a list.

```java
record Van(String name, List<String> codes) {}

var loading = new ArrayList<>(List.of("PX-1"));
var van = new Van("van 12", loading);
loading.add("PX-2");
System.out.println(van);
```

```text
Van[name=van 12, codes=[PX-1, PX-2]]
```

We never touched the van. Its contents changed all the same, because it holds the very list that we still have in our hands. If that van had been a key in a map, it would now be lost in the wrong drawer.

The repair is one line at the door.

```java
record SafeVan(String name, List<String> codes) {
    public SafeVan {
        codes = List.copyOf(codes);
    }
}

var boxes = new ArrayList<>(List.of("PX-1"));
var safe = new SafeVan("van 12", boxes);
boxes.add("PX-2");
System.out.println(safe);
```

```text
SafeVan[name=van 12, codes=[PX-1]]
```

`List.copyOf` makes a copy that nobody can change. If the list already is one of those, it's returned as it is, so there's no waste.

## When not to use one


The database layer JPA needs classes that it can change, with an empty constructor. So its entities stay ordinary classes, while the objects you send to the browser make fine records.

## Explain it in your own words

<details class="fm-q"><summary>What does a record write for you?</summary><div><p>A constructor, a reader for each part, <code>equals</code>, <code>hashCode</code> and <code>toString</code>. The fields are private and final.</p></div></details>
<details class="fm-q"><summary>What is a compact constructor?</summary><div><p>A constructor without a parameter list. It runs before the fields are set, so it’s the place to check or tidy the values.</p></div></details>
<details class="fm-q"><summary>How do you make a record with a list safe?</summary><div><p>Copy the list in the compact constructor with <code>List.copyOf</code>.</p></div></details>
