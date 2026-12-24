---
title: "Java Switch Expressions: What Did a Forgotten “break” Cost?"
subtitle: "Switch that returns a value, text blocks, and errors that explain themselves. Java 12 to 15."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 15
description: "How switch expressions remove fall-through bugs, how text blocks keep JSON and SQL readable, and how helpful null messages save time."
full_text: true
hook: >-
  One missing word. The parcel to Delhi was priced correctly, and then, because nobody wrote "break", the program carried on into the next line and priced it again as Agra. It had done exactly what it was told.
questions:
  - "How can a switch give back a value?"
  - "What does a text block do with the spaces?"
  - "Which null was it?"
burning: "Why did Java let you forget the \"break\" for twenty-four years?"
plot: >-
  Between March 2019 and September 2020, Java 12 to 15 arrived, one every six months. None is famous alone. Together they made everyday code calmer to read.
climax: >-
  **Because C did.** Java borrowed its switch from C, so that programmers of 1996 would feel at home, and the habit came along with it. The new arrow doesn't fix the old switch. It stands beside it, so the old code still runs and the new code can't forget.
---

## The old trap

Here's a price list in the old style, with one `break` missing.

```java
static int oldPrice(String city) {
    int price = 0;
    switch (city) {
        case "Pune": price = 60; break;
        case "Delhi": price = 150;
        case "Agra": price = 90; break;
        default: price = 200;
    }
    return price;
}

System.out.println(oldPrice("Delhi"));
```

```text
90
```

Delhi should cost a hundred and fifty. The program set that price, fell through to the next case, and replaced it.

## The arrow

Switch expressions became final in Java 14. With an arrow, only the right-hand side of the matching line runs. There's nothing to forget. One line can name several values. And the whole switch has a value, so you can return it or store it.

```java
static int price(String city) {
    return switch (city) {
        case "Pune", "Mumbai" -> 60;
        case "Delhi" -> 150;
        case "Agra" -> 90;
        default -> 200;
    };
}

System.out.println(price("Delhi") + " " + price("Mumbai"));
```

```text
150 60
```

If one case needs several lines, use curly brackets, and hand back the result with the word `yield`.

There's a second gift. A switch that gives a value must cover every possibility. With an enum, that means that the compiler checks your list.

```java
enum Status { BOOKED, ON_VAN, DELIVERED }

static String message(Status s) {
    return switch (s) {
        case BOOKED -> "We have your parcel";
        case ON_VAN -> "It is on its way";
    };
}
```

```text
error: the switch expression does not cover all possible input values
```
{: .refused}

We forgot the delivered ones, and Java noticed before the customer did. That's also a reason not to add a `default` out of habit. A default would have silenced the warning, today and on the day when somebody adds a fourth status.

## Text that looks like text

Before Java 15, a piece of JSON in a Java program was a wall of quotation marks, plus signs and backslashes. A text block starts and ends with three quotation marks, and what's between them is what you get.

```java
String json = """
    {
      "code": "%s",
      "city": "%s"
    }
    """.formatted("PX-104", "Pune");
System.out.print(json);
```

```text
{
  "code": "PX-104",
  "city": "Pune"
}
```

What about the spaces on the left? Java finds the line that's furthest to the left, counting the closing quotation marks, and removes that much from every line. So the indentation that belongs to your code goes away, and the indentation that belongs to the JSON stays. Move the closing marks to the left, and you keep more.


One warning. A text block makes SQL so easy to read that it's tempting to drop values straight into it. Don't. Text from a user goes through a prepared statement, with question marks for the values, exactly as before.

## Which null was it?

An old null pointer error gave a line number. If that line had four dots in it, you had to guess. Since Java 14 the message can name the guilty part, and from 15 it does so by default.

```java
String[][] vans = { {"PX-1", "PX-2"}, null };
try {
    System.out.println(vans[1][0].length());
} catch (NullPointerException e) {
    System.out.println(e.getMessage());
}
```

```text
Cannot load from object array because "vans[1]" is null
```

Three things on that line could have been missing. The message tells us that the second van was, and not the parcel inside it. That's an evening saved, and nobody had to change any code to get it. To name local variables like this, the program must be compiled with debug information, which the usual build tools include.

## How features grew up

Switch expressions were tried out in Java 12 and 13, and became final in 14. Text blocks were tried in 13 and 14, and became final in 15. That's the preview system at work: real users try a feature, complain, and get a better one. In the first version, the value was handed back with `break`. People found it confusing, and so we have `yield`.

## Explain it in your own words

<details class="fm-q"><summary>What does the arrow in a switch change?</summary><div><p>Only the matching line runs, so there’s no falling through. It can also name several values, and the switch as a whole can return a value.</p></div></details>
<details class="fm-q"><summary>When should you leave out <code>default</code>?</summary><div><p>When you switch over an enum or a sealed type and want the compiler to tell you about a missing case.</p></div></details>
<details class="fm-q"><summary>How does a text block decide which spaces to remove?</summary><div><p>It takes the smallest indentation of all the lines, including the closing quotation marks, and removes that much from each line.</p></div></details>
