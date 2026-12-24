---
title: "Java Optional and Dates: What Does “Nothing” Mean, and How Long Is a Day?"
subtitle: "Two everyday questions that Java 8 finally answered properly."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 8
description: "How to use Optional well, where not to use it, and how java.time handles dates, time zones and days that aren’t twenty-four hours long."
full_text: true
hook: >-
  Two bugs from one week. In the first, a method returned null, and nobody knew whether that meant "not found" or "something broke". In the second, a parcel promised for "the same time tomorrow" arrived at the wrong hour, twice a year.
questions:
  - "How do you say \"there may be nothing here\" in the type itself?"
  - "Where does Optional do more harm than good?"
  - "Why were the old date classes so dangerous?"
burning: "How long is a day?"
plot: >-
  Java 8 is remembered for lambdas, but it also fixed two old wounds: the null that means nothing in particular, and the date classes that everybody feared.
climax: >-
  **It depends where you're standing.** Usually twenty-four hours, but twenty-three or twenty-five when the clocks change. So decide what you mean. If you promised "the same time tomorrow", add a day. If you promised "in twenty-four hours", add hours. Java now lets you say which.
---

## An honest return type


```java
Map<String, String> places = new HashMap<>();
places.put("PX-1", "Pune");

Function<String, Optional<String>> find = code -> Optional.ofNullable(places.get(code));

System.out.println(find.apply("PX-1").map(String::toUpperCase).orElse("NOT FOUND"));
System.out.println(find.apply("PX-9").map(String::toUpperCase).orElse("NOT FOUND"));
```

```text
PUNE
NOT FOUND
```

The `map` step runs only if there's something inside. The `orElse` step supplies the answer when there isn't. No if, no null, and no way to forget.

There's a detail here that catches people. `orElse` always prepares its value, even when it isn't needed. If the fallback is expensive, or has an effect, use `orElseGet` with a lambda, which runs only when it's called for.

```java
static String askDepot() {
    System.out.println("(ringing the depot)");
    return "depot says Delhi";
}

System.out.println(find.apply("PX-1").orElse(askDepot()));
System.out.println(find.apply("PX-1").orElseGet(() -> askDepot()));
```

```text
(ringing the depot)
Pune
Pune
```

The first line rang the depot for nothing.

## Where it doesn't belong

Optional is meant for return values. Don't use it for fields or method parameters, where it adds a second kind of nothing, because the Optional itself could be null. Don't wrap a list in it. An empty list already says "none". And calling `get` without checking is only a null pointer with a longer name.

## Dates that stay still

The old `Date` could be changed after it was made, so two parts of a program could move each other's appointments. In `Calendar`, January was month zero. And `SimpleDateFormat` broke quietly when two threads shared one.

The java.time package gives each idea its own type, and none of them can be changed. A `LocalDate` is a square on the calendar, with no time. A `LocalDateTime` is what a clock on the wall says, with no place. A `ZonedDateTime` adds the place. An `Instant` is one exact moment, the same for everyone on Earth.

```java
java.time.LocalDate booked = java.time.LocalDate.of(2027, 1, 31);
System.out.println(booked.plusMonths(1));
System.out.println(booked.getDayOfWeek());
System.out.println(java.time.temporal.ChronoUnit.DAYS.between(booked, java.time.LocalDate.of(2027, 3, 1)));
```

```text
2027-02-28
SUNDAY
29
```

One month after the thirty-first of January is the last day of February. The original date hasn't moved. Each method returned a new one.

## The day the clocks change

India doesn't change its clocks, so it's easy to forget that others do. In London, the clocks go forward on the twenty-eighth of March 2027. A customer there is promised a call at the same time tomorrow.

```java
java.time.ZonedDateTime saturday = java.time.ZonedDateTime.of(2027, 3, 27, 10, 0, 0, 0, java.time.ZoneId.of("Europe/London"));
System.out.println(saturday.plusDays(1).toLocalTime());
System.out.println(saturday.plusHours(24).toLocalTime());
```

```text
10:00
11:00
```

Both lines look as though they mean the same thing. One keeps the clock time. The other keeps the length. For the same reason there are two types for amounts of time. A `Period` counts in days, months and years. A `Duration` counts in seconds.


```java
java.time.Instant moment = java.time.Instant.parse("2027-01-05T04:30:00Z");
System.out.println(moment.atZone(java.time.ZoneId.of("Asia/Kolkata")).toLocalTime());
System.out.println(moment.atZone(java.time.ZoneId.of("Europe/London")).toLocalTime());
```

```text
10:00
04:30
```

## Explain it in your own words

<details class="fm-q"><summary>What’s the difference between <code>orElse</code> and <code>orElseGet</code>?</summary><div><p><code>orElse</code> prepares its value every time. <code>orElseGet</code> runs its lambda only when the Optional is empty.</p></div></details>
<details class="fm-q"><summary>Where should you use Optional?</summary><div><p>As the return type of a method that may have no answer. Not for fields, parameters or collections.</p></div></details>
<details class="fm-q"><summary>When do you use <code>Instant</code>, and when <code>ZonedDateTime</code>?</summary><div><p><code>Instant</code> for a moment that has happened, such as a log entry. <code>ZonedDateTime</code> when the local clock and the place matter, such as an appointment.</p></div></details>
