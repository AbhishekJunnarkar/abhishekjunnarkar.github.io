---
title: "Java HashMap: Where Does a Parcel Go When Its Key Changes?"
subtitle: "Collections, buckets, and the promise between equals and hashCode."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 8
description: "How the Collections framework from Java 1.2 fits together, how a HashMap finds things so quickly, and why equals and hashCode must agree."
full_text: true
hook: >-
  The parcel is in the map. You can print the map and see it there. You ask for it by its own key, and the map says it has never heard of it.
questions:
  - "How does a HashMap find one thing among a million?"
  - "What do equals and hashCode promise each other?"
  - "Which collection should you choose?"
burning: "Where did the parcel go?"
plot: >-
  Java 1.2, in December 1998, gave Java the collections it still uses. We'll choose between them, open up the most famous one, and then lose a parcel in it on purpose.
climax: >-
  **Nowhere. It's in the drawer where its old key put it.** The map looks in the drawer that the new key points to, finds nothing, and tells you the truth as it sees it. Use keys that can't change, and the question never comes up.
---

## Four shapes

Before 1.2, Java had a few separate containers that didn't share much. The Collections framework gave them common interfaces, so that code can ask for "a list" without caring which kind.


Then you choose how it's built. `ArrayList` is a row of boxes, quick to read at any position, and nearly always the right list. `HashMap` and `HashSet` are the quickest for finding things, but keep no useful order. `LinkedHashMap` remembers the order in which things were added. `TreeMap` keeps its keys sorted, and pays a little for it.

```java
List<String> route = new ArrayList<>(Arrays.asList("Pune", "Delhi", "Agra", "Pune"));
System.out.println(route);
System.out.println(new LinkedHashSet<>(route));
System.out.println(new TreeSet<>(route));
```

```text
[Pune, Delhi, Agra, Pune]
[Pune, Delhi, Agra]
[Agra, Delhi, Pune]
```

The same four stops, three ways: as visited, without repeats, and sorted. The angle brackets arrived later, in Java 5. The containers are the 1998 ones.

## A wall of drawers


Two keys can land in the same drawer. That's called a collision, and it's normal. The map then compares the keys in that drawer one by one with `equals`. When the map gets three quarters full, it doubles the number of drawers and spreads everything out again. And since Java 8, a drawer that becomes too crowded is rearranged as a small sorted tree, so even a bad day stays reasonable.

So finding something takes two questions. Which drawer? That's `hashCode`. Which one in the drawer? That's `equals`.

## The promise

If two keys are equal, their hash codes must be the same. If you write one method and forget the other, you break that promise.

```java
static class BadCode {
    final String text;
    BadCode(String text) { this.text = text; }
    @Override public boolean equals(Object o) {
        return o instanceof BadCode && ((BadCode) o).text.equals(text);
    }
}

Map<BadCode, String> shelf = new HashMap<>();
shelf.put(new BadCode("PX-104"), "Pune");
System.out.println(new BadCode("PX-104").equals(new BadCode("PX-104")));
System.out.println(shelf.get(new BadCode("PX-104")));
```

```text
true
null
```

The two codes are equal, and the map still can't find the parcel. Without a `hashCode` of its own, each object gets a number that has nothing to do with its text. The second code led to a different drawer.

The repair is one line, built from the same field that `equals` uses.

```java
static class Code {
    String text;
    Code(String text) { this.text = text; }
    @Override public boolean equals(Object o) {
        return o instanceof Code && ((Code) o).text.equals(text);
    }
    @Override public int hashCode() { return text.hashCode(); }
}

Map<Code, String> rack = new HashMap<>();
rack.put(new Code("PX-104"), "Pune");
System.out.println(rack.get(new Code("PX-104")));
```

```text
Pune
```

The reverse isn't promised. Two different keys may share a hash code. That costs a little time, and nothing else.

## Losing a parcel on purpose

Look at that class again. Its text isn't final. So let's store a parcel, and then correct a typing mistake in the key.

```java
Code key = new Code("PX-200");
rack.put(key, "Delhi");
key.text = "PX-201";

System.out.println(rack.get(key));
System.out.println(rack.get(new Code("PX-200")));
System.out.println(rack.containsValue("Delhi"));
```

```text
null
null
true
```

We asked with the very same object that we stored, and got nothing. The old code doesn't work either. Yet the last line says that Delhi is in there. Nothing crashed, and nothing was logged.

## Changing a list while walking through it

One more surprise from the same family. If you remove from a list inside a for-each loop, Java usually stops you with a `ConcurrentModificationException`. The walk notices that the list changed under its feet. Ask the iterator to do the removing, or, since Java 8, give the list a rule.

```java
List<String> codes = new ArrayList<>(Arrays.asList("PX-1", "", "PX-2", ""));
for (Iterator<String> it = codes.iterator(); it.hasNext();) {
    if (it.next().isEmpty()) it.remove();
}
System.out.println(codes);

List<String> again = new ArrayList<>(Arrays.asList("PX-1", "", "PX-2"));
again.removeIf(String::isEmpty);
System.out.println(again);
```

```text
[PX-1, PX-2]
[PX-1, PX-2]
```

## Explain it in your own words

<details class="fm-q"><summary>What happens inside <code>HashMap.get</code>?</summary><div><p>It turns the key’s hash code into a drawer number, goes to that drawer, and compares the keys there with <code>equals</code> until one matches.</p></div></details>
<details class="fm-q"><summary>What must be true of <code>equals</code> and <code>hashCode</code>?</summary><div><p>Equal objects must have equal hash codes. Unequal objects may share one, which only costs a little time.</p></div></details>
<details class="fm-q"><summary>When would you pick a TreeMap over a HashMap?</summary><div><p>When you need the keys in order, or questions such as "the first key after this one". Otherwise the HashMap is quicker.</p></div></details>
