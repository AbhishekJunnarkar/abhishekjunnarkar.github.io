---
title: "Java Lambdas: How Do You Hand Over a Piece of Behaviour?"
subtitle: "Lambdas, functional interfaces, method references and default methods, from Java 8."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 8
description: "What a lambda is in Java, which built-in functional interfaces to know, when a method reference reads better, and why default methods were needed."
full_text: true
hook: >-
  You want to sort parcels by weight. In Java 7 that took a class with no name, a method, two brackets and a prayer. The part that mattered was four words long.
questions:
  - "What is a lambda, if Java has no loose functions?"
  - "Which ready-made function types should you know?"
  - "Why can’t a lambda change a variable outside it?"
burning: "How did Java add a method to an interface that millions of classes had already implemented?"
plot: >-
  Java 8 arrived in March 2014. Its lambdas are the reason that Java before it and Java after it look like different languages. We'll pass behaviour around, combine it, and meet the quiet trick that made it possible.
climax: >-
  **It gave the interface the answer as well as the question.** A default method comes with a body, so old classes that never heard of it simply inherit one. Without that, adding `forEach` to every collection would have broken half the Java in the world.
---

## From five lines to one

Here's the nameless class from Java 1.1 again, this time comparing two parcels. Under it is the same thing as a lambda.

```java
static class Parcel {
    final String code; final int kilos;
    Parcel(String code, int kilos) { this.code = code; this.kilos = kilos; }
    String code() { return code; }
    int kilos() { return kilos; }
    @Override public String toString() { return code + ":" + kilos; }
}

List<Parcel> parcels = Arrays.asList(new Parcel("PX-2", 7), new Parcel("PX-1", 7), new Parcel("PX-3", 4));

Comparator<Parcel> oldWay = new Comparator<Parcel>() {
    @Override public int compare(Parcel a, Parcel b) {
        return Integer.compare(a.kilos(), b.kilos());
    }
};
Comparator<Parcel> newWay = (a, b) -> Integer.compare(a.kilos(), b.kilos());

parcels.sort(oldWay);
System.out.println(parcels);
parcels.sort(newWay.reversed());
System.out.println(parcels);
```

```text
[PX-3:4, PX-2:7, PX-1:7]
[PX-2:7, PX-1:7, PX-3:4]
```

On the left of the arrow are the inputs. On the right is the result. The types are missing because the compiler can work them out from where the lambda is used.

## An interface with one job

Java has no loose functions. A lambda is always an object that fits an interface with exactly one abstract method. That's called a functional interface. `Comparator` has one. So does `Runnable`. When Java sees the arrow, it asks which interface is wanted here, and fills in the one missing method.

You can write your own, but the usual shapes are ready in java.util.function. Four are worth knowing by heart.


```java
Function<Parcel, String> label = p -> p.code() + " (" + p.kilos() + " kg)";
Predicate<Parcel> heavy = p -> p.kilos() > 5;
Consumer<String> print = text -> System.out.println(text);
Supplier<Parcel> sample = () -> new Parcel("PX-0", 1);

print.accept(label.apply(sample.get()));
System.out.println(heavy.negate().test(sample.get()));
Function<Parcel, Integer> labelLength = label.andThen(String::length);
System.out.println(labelLength.apply(sample.get()));
```

```text
PX-0 (1 kg)
true
11
```

The last two examples join small pieces into bigger ones. A predicate can be turned round, or combined with another. A function can be followed by the next.

## When the lambda only passes things on

If a lambda does nothing but call one method, you can name the method and leave out the rest. Two colons join the owner and the method. That's a method reference.

Comparators gain the most from it. This sorts by weight, and settles ties by code.

```java
parcels.sort(Comparator.comparingInt(Parcel::kilos).thenComparing(Parcel::code));
System.out.println(parcels);
parcels.forEach(System.out::println);
```

```text
[PX-3:4, PX-1:7, PX-2:7]
PX-3:4
PX-1:7
PX-2:7
```

You can nearly read the first line aloud: comparing by kilos, then comparing by code. When a method reference is clearer, use it. When it makes the reader stop and think, keep the lambda.

## Variables from outside


```java
int total = 0;
parcels.forEach(p -> total += p.kilos());
```

```text
error: local variables referenced from a lambda expression must be final or effectively final
```
{: .refused}

The reason is that a lambda may run later, or on another thread, when the method that owned the variable has long finished. Java gives the lambda a copy, and doesn't let the copy and the original disagree.

It's also a hint. If you want a total, don't change something from inside. Ask for the total.

```java
System.out.println(parcels.stream().mapToInt(Parcel::kilos).sum());
```

```text
18
```

## A method that comes with an answer

Look at `parcels.forEach` again. `List` is an interface from 1998. The method `forEach` came to it in 2014. In older Java, adding a method to an interface broke every class that implemented it, because each of them was suddenly missing something.

Java 8 introduced methods that have a body inside an interface, marked with the word `default`.

```java
interface Tracker {
    String locate(String code);

    default String locateOr(String code, String fallback) {
        String place = locate(code);
        return place == null ? fallback : place;
    }
}

Tracker tracker = code -> code.equals("PX-1") ? "Pune" : null;
System.out.println(tracker.locateOr("PX-1", "unknown"));
System.out.println(tracker.locateOr("PX-9", "unknown"));
```

```text
Pune
unknown
```

There's still only one abstract method, so a lambda can still fill it. If a class inherits the same default from two interfaces, Java won't guess. The class must choose.

## Explain it in your own words

<details class="fm-q"><summary>What is a functional interface?</summary><div><p>An interface with exactly one abstract method. A lambda supplies the body of that method. Default and static methods don’t count.</p></div></details>
<details class="fm-q"><summary>What does effectively final mean?</summary><div><p>The variable is never given a new value after its first one, so it could have been marked final. Only such local variables can be used inside a lambda.</p></div></details>
<details class="fm-q"><summary>Why were default methods added?</summary><div><p>So that existing interfaces, above all the collections, could gain new methods without breaking the classes that already implemented them.</p></div></details>
