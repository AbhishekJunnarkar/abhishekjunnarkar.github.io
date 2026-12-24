---
title: "Java Generics: What Happens to Your Types After You Compile?"
subtitle: "Generics, wildcards and erasure, from Java 5."
date: 2026-12-24
minutes: 5
series: java-one-version-at-a-time
tags: ["Java"]
java: 8
description: "Why generics were added in Java 5, why a list of strings isn’t a list of objects, what the wildcards mean, and what erasure takes away."
full_text: true
hook: >-
  You write a list of strings, and Java guards it fiercely. Try to add a number, and it won't even compile. Then the program runs, and at that moment the list has no idea that it was ever meant for strings.
questions:
  - "What did generics save us from?"
  - "Why isn’t a list of strings a list of objects?"
  - "When do you need \"extends\", and when \"super\"?"
burning: "Why would Java check your types so carefully and then forget them?"
plot: >-
  Java 5, in September 2004, was the biggest change to the language in its first ten years. Generics are the largest part of it. We'll see what they prevent, where they feel stubborn, and what they quietly drop.
climax: >-
  **So that the old world could keep running.** By 2004 there were years of compiled Java that used plain lists. If the types had stayed in the running program, old and new code couldn't have shared a list. Java chose to check at compile time, forget afterwards, and break nobody.
---

## Before and after

Before Java 5, a list held objects of any kind. Taking something out needed a cast, which is a promise to the compiler that you know better. If you were wrong, you found out in production.

With generics, you say what the list holds, and the compiler keeps the promise for you.

```java
List<String> cities = new ArrayList<>();
cities.add("Pune");
String first = cities.get(0);
System.out.println(first.length());
```

```text
4
```

No cast. And if somebody tries to add a number, the program doesn't get as far as running.

```java
cities.add(42);
```

```text
error: incompatible types: int cannot be converted to String
```
{: .refused}

The mistake moved from two in the morning to the moment you typed it. That's the whole purpose.

## Your own generic class and method

You can write the placeholder yourself. By habit it's one capital letter, such as T for type. Here is a method that returns the largest item of any list, provided that the items know how to compare themselves.

```java
static <T extends Comparable<T>> T largest(List<T> items) {
    T best = items.get(0);
    for (T item : items) {
        if (item.compareTo(best) > 0) best = item;
    }
    return best;
}

System.out.println(largest(Arrays.asList(4, 31, 7)));
System.out.println(largest(Arrays.asList("Agra", "Pune", "Delhi")));
```

```text
31
Pune
```

The part that says T extends Comparable is a bound. It lets the method call `compareTo`, because every T that's allowed in is known to have it.

## The surprise


```java
List<Object> things = new ArrayList<String>();
```

```text
error: incompatible types: ArrayList<String> cannot be converted to List<Object>
```
{: .refused}

Suppose Java allowed it. You could then add a van to `things`, because a van is an object. But the real list underneath is a list of strings, and somebody will soon take out a van and ask for its length. Java stops this at the first step.

## Extends to read, super to write

Sometimes a method really should accept many kinds of list. That's what the question mark is for.

If you only want to **read** from the list, ask for "anything that extends Number". You can take numbers out of it safely, but you can't put any in, because you don't know which kind it holds.

If you only want to **write** into the list, ask for "anything that is a super type of Integer". Whatever it is, it has room for an integer.

```java
static double sum(List<? extends Number> source) {
    double total = 0;
    for (Number n : source) total += n.doubleValue();
    return total;
}

static void addWeights(List<? super Integer> target) {
    target.add(4);
    target.add(7);
}

List<Number> weights = new ArrayList<>();
weights.add(0.5);
addWeights(weights);
System.out.println(weights + " " + sum(weights));
System.out.println(sum(Arrays.asList(1, 2, 3)));
```

```text
[0.5, 4, 7] 11.5
6.0
```

People remember it as PECS: producer extends, consumer super. If the list produces values for you, use extends. If it consumes them, use super. If it does both, use neither.

## What's left at run time

Now the strange part. Make two lists with different types, and ask what they are.

```java
List<String> names = new ArrayList<>();
List<Integer> numbers = new ArrayList<>();
System.out.println(names.getClass() == numbers.getClass());
```

```text
true
```

They're the same class. The compiler used the types to check your work, added casts where they were needed, and then removed the types. This is called **erasure**.

It explains several odd rules. You can't write `new T()`, because by then nobody knows what T was. You can't ask whether something is an instance of a list of strings, only of a list. And a plain old list without a type can still smuggle the wrong thing in.

```java
List<String> safe = new ArrayList<>();
List raw = safe;
raw.add(42);
System.out.println(safe.size());
try {
    String s = safe.get(0);
} catch (ClassCastException e) {
    System.out.println("the cast failed here, far from the mistake");
}
```

```text
1
the cast failed here, far from the mistake
```

The number went in without a sound. The failure came later, on an innocent line. When the compiler warns you about a raw type or an unchecked call, this is what it's warning you about.

## Explain it in your own words

<details class="fm-q"><summary>What is type erasure?</summary><div><p>The compiler checks generic types and then removes them from the running program, adding casts where they’re needed. A list of strings and a list of integers are the same class when the program runs.</p></div></details>
<details class="fm-q"><summary>What does PECS mean?</summary><div><p>Producer extends, consumer super. Use <code>? extends T</code> for a list you only read from, and <code>? super T</code> for one you only add to.</p></div></details>
<details class="fm-q"><summary>Why isn’t <code>List&lt;String&gt;</code> a <code>List&lt;Object&gt;</code>?</summary><div><p>Because you could then add something that isn’t a string through the second name, and break everyone who uses the first.</p></div></details>
