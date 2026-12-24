---
title: "Java 10 and 11: Does “var” Make Java Forget Its Types?"
subtitle: "Shorter declarations, a modern HTTP client, and releases every six months."
date: 2026-12-24
minutes: 4
series: java-one-version-at-a-time
tags: ["Java"]
java: 11
description: "What var does and doesn’t do, the HTTP client in Java 11, new string methods, running a single source file, and how LTS releases work."
full_text: true
hook: >-
  A new colleague opens the code and sees the word "var" on every other line. "So Java is like JavaScript now?" It's a fair question. The compiler finds it very funny.
questions:
  - "When does var help the reader, and when does it hurt?"
  - "How do you call a web service without a library?"
  - "Why do versions suddenly arrive so fast?"
burning: "Does \"var\" make Java forget its types?"
plot: >-
  Java 10 and 11 both came in 2018, six months apart. One of them changed how a line begins. The other became the version that many companies moved to after Java 8.
climax: >-
  **No. It only stops you from saying them twice.** The compiler works out the type once, from the right-hand side, and holds you to it for good. The type is as strict as ever. It's just no longer written down where you could already see it.
---

## The word var

With `var`, you leave out the type of a local variable, and the compiler takes it from the value.

```java
var perCity = new TreeMap<String, List<String>>();
perCity.put("Pune", List.of("PX-1", "PX-2"));
for (var entry : perCity.entrySet()) {
    System.out.println(entry.getKey() + " has " + entry.getValue().size());
}
```

```text
Pune has 2
```

Without it, the loop line would need the full type of a map entry, which is a mouthful. Now try to change your mind about a type.

```java
var kilos = 4;
kilos = "four";
```

```text
error: incompatible types: String cannot be converted to int
```
{: .refused}

`kilos` was an int from its first line, and it stays one. The word works only for local variables that get a value at once. It isn't allowed for fields, parameters or return types, because those are promises to other people and should be written out.

Use it when the right-hand side already shows the type, or when the type is long and dull. Avoid it when the reader would have to guess. `var result = service.process(data)` tells nobody anything.

## Small helpers for text

Java 11 gave strings the methods that every project had been writing for itself.

```java
System.out.println("   ".isBlank());
System.out.println("[" + "  Pune ".strip() + "]");
System.out.println("-".repeat(10));
System.out.println("PX-1\nPX-2\n".lines().count());
```

```text
true
[Pune]
----------
2
```

`strip` is the modern form of `trim`. It understands every kind of space in Unicode, not only the old ones.

## Calling a web service

For twenty years, Java's own way to make a web request was so awkward that everyone brought a library. Java 11 has a proper client. To test it without the internet, we start a tiny server in the same program, using one that has been inside the JDK since Java 6.

```java
var server = com.sun.net.httpserver.HttpServer.create(new InetSocketAddress("localhost", 0), 0);
server.createContext("/parcels/PX-104", exchange -> {
    byte[] body = "Pune".getBytes();
    exchange.sendResponseHeaders(200, body.length);
    exchange.getResponseBody().write(body);
    exchange.close();
});
server.start();

var client = java.net.http.HttpClient.newBuilder()
    .connectTimeout(java.time.Duration.ofSeconds(2))
    .build();
var request = java.net.http.HttpRequest
    .newBuilder(URI.create("http://localhost:" + server.getAddress().getPort() + "/parcels/PX-104"))
    .timeout(java.time.Duration.ofSeconds(2))
    .build();

var response = client.send(request, java.net.http.HttpResponse.BodyHandlers.ofString());
System.out.println(response.statusCode() + " " + response.body());
```

```text
200 Pune
```

There are three parts: a client, a request and a response. Make one client and share it, because it keeps connections open for the next call. And set both time limits. Without them, a silent server can hold your thread for as long as it likes.

If you don't want to wait, `sendAsync` returns a `CompletableFuture`, and everything from that piece applies.

```java
client.sendAsync(request, java.net.http.HttpResponse.BodyHandlers.ofString())
    .thenApply(r -> r.body().toUpperCase())
    .thenAccept(System.out::println)
    .join();
server.stop(0);
```

```text
PUNE
```


## Run a file

From Java 11 you can run a single source file without compiling it first. Type `java Report.java` and it runs. It makes Java usable for small scripts, and for trying things out.

## A train every six months

Java 9 was more than three years in the making, because one big feature held up everything else. After that, the plan changed. A release now leaves every six months, like a train, in March and September. If a feature isn't ready, it takes the next one.

Every few trains, one is marked for long-term support. That was 11, then 17, then 21, and since then they come every two years. Companies mostly travel on those. The LTS label is a promise from vendors about patches. It doesn't mean that the other versions are unfinished.

Java 11 also removed things. The parts for XML binding and web services that had been inside the JDK moved out, and you add them as ordinary libraries if you need them. It has surprised many teams on their way from Java 8.

## Explain it in your own words

<details class="fm-q"><summary>Is <code>var</code> dynamic typing?</summary><div><p>No. The compiler fixes the type from the first value, and checks it as strictly as if you’d written it.</p></div></details>
<details class="fm-q"><summary>Where can’t you use <code>var</code>?</summary><div><p>For fields, method parameters, return types, or a local variable without a first value.</p></div></details>
<details class="fm-q"><summary>Which time limits does an HTTP call need?</summary><div><p>One for connecting and one for the whole request. By default, neither is set.</p></div></details>
