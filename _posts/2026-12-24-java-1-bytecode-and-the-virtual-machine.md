---
title: "Java 1: Why Did “Write Once, Run Anywhere” Need a Computer That Doesn’t Exist?"
subtitle: "Bytecode, references, strings and the rubbish collector, 1996."
date: 2026-12-24
minutes: 5
series: java-one-version-at-a-time
tags: ["Java"]
java: 8
description: "How bytecode and the Java virtual machine work, why Java always passes by value, why strings never change, and what Java 1.0 and 1.1 got right."
full_text: true
hook: >-
  In the early nineties, a program was built for one kind of machine. Move it to another, and you built it again. Java's answer was odd. It built every program for a computer that nobody could buy.
questions:
  - "What does the Java compiler really produce?"
  - "When you hand an object to a method, what is handed over?"
  - "Why can’t a string be changed?"
burning: "How can code for an imaginary machine ever be fast?"
plot: >-
  Java 1.0 arrived in January 1996 and 1.1 a year later. Most of what they decided is still under every Java program, so we'll look at the machine first, then at objects and strings.
climax: >-
  **Because the imaginary machine watches the program run.** It starts by interpreting, notices the few methods that are used the most, and compiles those into real machine code while the program is going. An ordinary compiler has to guess what will matter. The virtual machine has seen it. Java 1 didn't know this trick yet, and it was slow. HotSpot made it standard in Java 1.3.
---

## A compiler with no real target

The Java compiler doesn't produce instructions for your processor. It produces bytecode, which is instructions for the Java virtual machine. Each kind of computer then needs only one thing written for it: the virtual machine itself.

Take a method that adds two weights.

```java
static int total(int a, int b) {
    return a + b;
}

System.out.println(total(4, 7));
```

```text
11
```

Java comes with a tool called `javap` that shows the bytecode inside a compiled class. For that method it shows this.

```plaintext
iload_0
iload_1
iadd
ireturn
```

Put the first number on a pile. Put the second on top. Add the top two. Return what's left. There are no registers and no mention of any real chip. That's why the same file runs on a laptop, a server and a payment terminal.

Three names are easy to mix up. The **JVM** is the machine that runs bytecode. The **JRE** is that machine plus the standard library. The **JDK** is all of that plus the tools to build programs, such as the compiler.

## What a variable holds

Java has two kinds of values. The eight primitive types, such as `int` and `boolean`, hold the value itself. Everything else holds a reference, which is like an address written on a slip of paper. The object lives somewhere else, in an area called the heap.

When you call a method, Java copies what the variable holds. Always. For an object, that means it copies the slip of paper, not the house.

```java
static class Parcel {
    String city;
    Parcel(String city) { this.city = city; }
}

static void redirect(Parcel p) { p.city = "Delhi"; }
static void replace(Parcel p) { p = new Parcel("Mumbai"); }

Parcel parcel = new Parcel("Pune");
redirect(parcel);
System.out.println(parcel.city);
replace(parcel);
System.out.println(parcel.city);
```

```text
Delhi
Delhi
```

The first method followed the address and changed the parcel, so we see the change. The second wrote a new address on its own copy of the slip. Our slip didn't notice. So Java passes everything by value, and for objects that value is a reference.

## Same thing, or equal things?

Two slips of paper can hold the same address, or addresses of two houses that look alike. The double equals sign asks the first question. The `equals` method asks the second.

```java
String a = "Pune";
String b = "Pune";
String c = new String("Pune");
System.out.println(a == b);
System.out.println(a == c);
System.out.println(a.equals(c));
```

```text
true
false
true
```

The first line is true because Java keeps one shared copy of each string written in the code. The second is false because `new` insists on a separate object. The code that works by luck in the first case fails in the second, so compare text with `equals`.

## Strings that never change


```java
String city = "pune";
city.toUpperCase();
System.out.println(city);
city = city.toUpperCase();
System.out.println(city);
```

```text
pune
PUNE
```

It feels wasteful, and it buys a lot. A string can be shared between threads without a lock. It can be a key in a map and never move. And nobody can change a file name between the moment it's checked and the moment it's opened.

When you build text piece by piece in a loop, use a `StringBuilder`, which can be changed, and turn it into a string at the end.

## Nobody frees memory by hand

In C, you ask for memory and give it back yourself. Forget, and the program leaks. Give it back twice, and it breaks. Java 1 took the job away. An object stays as long as something can still reach it. After that, the garbage collector may take the space back, at a moment it chooses.

## What 1.1 added

Java 1.1 let one class live inside another, including small classes with no name, written on the spot. It also brought reflection, which lets a program inspect classes while it runs, and JDBC, one standard way to talk to databases.

```java
Runnable job = new Runnable() {
    public void run() { System.out.println("van loaded"); }
};
job.run();
```

```text
van loaded
```

Five lines to say one thing. Remember this shape. Java 8 will reduce it to one line, seventeen years later.

## Explain it in your own words

<details class="fm-q"><summary>Is Java pass by value or pass by reference?</summary><div><p>Always by value. For an object, the value that’s copied is a reference, so a method can change the object, but can’t make your variable point to another one.</p></div></details>
<details class="fm-q"><summary>What’s the difference between the JDK, the JRE and the JVM?</summary><div><p>The JVM runs bytecode. The JRE is the JVM with the standard library. The JDK adds the tools for building programs.</p></div></details>
<details class="fm-q"><summary>Why are strings immutable?</summary><div><p>So that they can be shared safely between threads, used as map keys, reused from one pool, and trusted after they’ve been checked.</p></div></details>
