---
title: "Java Design Patterns: Why Learn 23 If You Should Use So Few?"
subtitle: "Creational, structural and behavioural patterns, told through one parcel."
date: 2027-01-02
minutes: 22
series: java-one-version-at-a-time
tags: ["Java", "Architecture", "Design patterns"]
java: 21
description: "All 23 Gang of Four design patterns in modern Java: creational, structural and behavioural, each with the problem it solves, code that runs, and when to leave it out."
full_text: true
hook: >-
  A developer has to change one delivery price. They open a class called “PriceStrategyFactoryProvider”, which sends them to a factory. The factory sends them to an interface. The interface has one implementation, and inside it, six files from where they started, they find the price: kilos times twelve. Whoever built this knew their design patterns. So why was it so hard to change one number?
questions:
  - q: "What are the three groups of patterns for?"
    a: "Creational patterns decide how objects are made. Structural patterns decide how they fit together. Behavioural patterns decide how they share the work."
  - q: "Adapter, decorator, proxy and facade all wrap something. What’s the difference?"
    a: "An adapter changes the shape. A decorator adds something. A proxy controls access. A facade hides a crowd."
  - q: "Which patterns has modern Java almost swallowed?"
    a: "Strategy and command are often just a lambda now. Iterator is built into the for loop. A sealed type with a switch does most of what visitor was for."
burning: "Which pattern should you reach for first?"
plot: >-
  In 1994 four authors, soon known as the Gang of Four, gave names to 23 designs that kept turning up in good programs. We’ll follow one parcel from the booking desk to the customer’s door and meet all 23 on the way. Each gets the problem it solves, a few lines of Java that run, and a warning. At the end we’ll go back to those six files.
climax: >-
  **None of them. Write the plain version first, and wait for the second case.** One price needs a multiplication. The second way of pricing is what earns a strategy, and the third country is what earns a factory. The author of those six files had learned 23 answers and used several of them before anybody had asked a question. So learn all the patterns, mostly to recognise them: in Java itself, in Spring, and in code that’s starting to ask for one. The skill isn’t in adding a pattern. It’s in knowing what would have to change before you needed it.
---

## Three groups, three questions

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 282" role="img" aria-label="The 23 patterns in three groups. Creational, how things get made: factory method, abstract factory, builder, prototype, singleton. Structural, how things fit together: adapter, bridge, composite, decorator, facade, flyweight, proxy. Behavioural, who does what: chain of responsibility, command, interpreter, iterator, mediator, memento, observer, state, strategy, template method, visitor." xmlns="http://www.w3.org/2000/svg"><defs><marker id="dpm-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="6" y="10" width="228" height="50" rx="12"/><text x="120" y="31" class="sd-t">Creational: 5</text><text x="120" y="48" class="sd-s">how things get made</text></g>
<g class="sd-n sd-client"><rect x="6" y="72" width="228" height="28" rx="8"/><text x="120" y="90" class="sd-s" style="fill:#0F182F">Factory method</text></g>
<g class="sd-n sd-client"><rect x="6" y="106" width="228" height="28" rx="8"/><text x="120" y="124" class="sd-s" style="fill:#0F182F">Abstract factory</text></g>
<g class="sd-n sd-client"><rect x="6" y="140" width="228" height="28" rx="8"/><text x="120" y="158" class="sd-s" style="fill:#0F182F">Builder</text></g>
<g class="sd-n sd-client"><rect x="6" y="174" width="228" height="28" rx="8"/><text x="120" y="192" class="sd-s" style="fill:#0F182F">Prototype</text></g>
<g class="sd-n sd-client"><rect x="6" y="208" width="228" height="28" rx="8"/><text x="120" y="226" class="sd-s" style="fill:#0F182F">Singleton</text></g>
<g class="sd-n sd-store"><rect x="246" y="10" width="228" height="50" rx="12"/><text x="360" y="31" class="sd-t">Structural: 7</text><text x="360" y="48" class="sd-s">how things fit together</text></g>
<g class="sd-n sd-store"><rect x="246" y="72" width="110" height="28" rx="8"/><text x="301" y="90" class="sd-s" style="fill:#0F182F">Adapter</text></g>
<g class="sd-n sd-store"><rect x="364" y="72" width="110" height="28" rx="8"/><text x="419" y="90" class="sd-s" style="fill:#0F182F">Bridge</text></g>
<g class="sd-n sd-store"><rect x="246" y="106" width="110" height="28" rx="8"/><text x="301" y="124" class="sd-s" style="fill:#0F182F">Composite</text></g>
<g class="sd-n sd-store"><rect x="364" y="106" width="110" height="28" rx="8"/><text x="419" y="124" class="sd-s" style="fill:#0F182F">Decorator</text></g>
<g class="sd-n sd-store"><rect x="246" y="140" width="110" height="28" rx="8"/><text x="301" y="158" class="sd-s" style="fill:#0F182F">Facade</text></g>
<g class="sd-n sd-store"><rect x="364" y="140" width="110" height="28" rx="8"/><text x="419" y="158" class="sd-s" style="fill:#0F182F">Flyweight</text></g>
<g class="sd-n sd-store"><rect x="246" y="174" width="110" height="28" rx="8"/><text x="301" y="192" class="sd-s" style="fill:#0F182F">Proxy</text></g>
<g class="sd-n sd-guard"><rect x="486" y="10" width="228" height="50" rx="12"/><text x="600" y="31" class="sd-t">Behavioural: 11</text><text x="600" y="48" class="sd-s">who does what</text></g>
<g class="sd-n sd-guard"><rect x="486" y="72" width="110" height="28" rx="8"/><text x="541" y="90" class="sd-s" style="fill:#0F182F">Chain of resp.</text></g>
<g class="sd-n sd-guard"><rect x="604" y="72" width="110" height="28" rx="8"/><text x="659" y="90" class="sd-s" style="fill:#0F182F">Command</text></g>
<g class="sd-n sd-guard"><rect x="486" y="106" width="110" height="28" rx="8"/><text x="541" y="124" class="sd-s" style="fill:#0F182F">Interpreter</text></g>
<g class="sd-n sd-guard"><rect x="604" y="106" width="110" height="28" rx="8"/><text x="659" y="124" class="sd-s" style="fill:#0F182F">Iterator</text></g>
<g class="sd-n sd-guard"><rect x="486" y="140" width="110" height="28" rx="8"/><text x="541" y="158" class="sd-s" style="fill:#0F182F">Mediator</text></g>
<g class="sd-n sd-guard"><rect x="604" y="140" width="110" height="28" rx="8"/><text x="659" y="158" class="sd-s" style="fill:#0F182F">Memento</text></g>
<g class="sd-n sd-guard"><rect x="486" y="174" width="110" height="28" rx="8"/><text x="541" y="192" class="sd-s" style="fill:#0F182F">Observer</text></g>
<g class="sd-n sd-guard"><rect x="604" y="174" width="110" height="28" rx="8"/><text x="659" y="192" class="sd-s" style="fill:#0F182F">State</text></g>
<g class="sd-n sd-guard"><rect x="486" y="208" width="110" height="28" rx="8"/><text x="541" y="226" class="sd-s" style="fill:#0F182F">Strategy</text></g>
<g class="sd-n sd-guard"><rect x="604" y="208" width="110" height="28" rx="8"/><text x="659" y="226" class="sd-s" style="fill:#0F182F">Template method</text></g>
<g class="sd-n sd-guard"><rect x="486" y="242" width="110" height="28" rx="8"/><text x="541" y="260" class="sd-s" style="fill:#0F182F">Visitor</text></g>
</svg><figcaption>All 23 on one page. The group tells you which kind of problem to look for.</figcaption></figure>

The [original book](https://www.oreilly.com/library/view/design-patterns-elements/0201633612/) sorted its patterns by purpose, and the sorting is half the value. When something feels awkward, ask which kind of awkward it is.

- **Creational, five patterns.** Is the trouble in how objects get made?
- **Structural, seven patterns.** Is it in how they fit together?
- **Behavioural, eleven patterns.** Is it in who does what, and who tells whom?

The book’s examples were in C++ and Smalltalk. Languages have moved on since. Java now has lambdas, records, enums and sealed types, and some patterns have shrunk to a line. They’re still worth knowing by name, because the problem is still there even when the code has gone.

Our parcel company is invented. Its parcel is PX-7, two kilos of books, on its way from Pune to Delhi.

## Creational: how things get made

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 322" role="img" aria-label="Five ways to make things. Factory method: a subclass picks one of bike or truck. Abstract factory: a matching set of label and customs form. Builder: parts added step by step, then built. Prototype: a copy with one change. Singleton: everyone gets the same one." xmlns="http://www.w3.org/2000/svg"><defs><marker id="dpc-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-guard"><rect x="10" y="8" width="170" height="50" rx="12"/><text x="95" y="29" class="sd-t">Factory method</text><text x="95" y="46" class="sd-s">a subclass chooses</text></g>
<g class="sd-n sd-client"><rect x="236" y="8" width="136" height="50" rx="12"/><text x="304" y="29" class="sd-t">Bike</text><text x="304" y="46" class="sd-s">or a truck</text></g>
<path class="sd-e" d="M180,33 H234" marker-end="url(#dpc-a)"/>
<g class="sd-n sd-guard"><rect x="10" y="72" width="170" height="50" rx="12"/><text x="95" y="93" class="sd-t">Abstract factory</text><text x="95" y="110" class="sd-s">a matching set</text></g>
<g class="sd-n sd-client"><rect x="236" y="72" width="136" height="50" rx="12"/><text x="304" y="93" class="sd-t">Label</text><text x="304" y="110" class="sd-s">German</text></g>
<g class="sd-n sd-client"><rect x="405" y="72" width="136" height="50" rx="12"/><text x="473" y="93" class="sd-t">Customs form</text><text x="473" y="110" class="sd-s">German</text></g>
<path class="sd-e" d="M180,97 H234" marker-end="url(#dpc-a)"/>
<g class="sd-n sd-guard"><rect x="10" y="136" width="170" height="50" rx="12"/><text x="95" y="157" class="sd-t">Builder</text><text x="95" y="174" class="sd-s">step by step</text></g>
<g class="sd-n sd-client"><rect x="236" y="136" width="136" height="50" rx="12"/><text x="304" y="157" class="sd-t">Pune to Delhi</text><text x="304" y="174" class="sd-s">first part</text></g>
<g class="sd-n sd-client"><rect x="405" y="136" width="136" height="50" rx="12"/><text x="473" y="157" class="sd-t">2 kilos</text><text x="473" y="174" class="sd-s">next part</text></g>
<g class="sd-n sd-client"><rect x="574" y="136" width="136" height="50" rx="12"/><text x="642" y="157" class="sd-t">Booking</text><text x="642" y="174" class="sd-s">checked, done</text></g>
<path class="sd-e" d="M180,161 H234" marker-end="url(#dpc-a)"/>
<path class="sd-e" d="M372,161 H403" marker-end="url(#dpc-a)"/>
<path class="sd-e" d="M541,161 H572" marker-end="url(#dpc-a)"/>
<g class="sd-n sd-guard"><rect x="10" y="200" width="170" height="50" rx="12"/><text x="95" y="221" class="sd-t">Prototype</text><text x="95" y="238" class="sd-s">copy, then change</text></g>
<g class="sd-n sd-client"><rect x="236" y="200" width="136" height="50" rx="12"/><text x="304" y="221" class="sd-t">PX-7</text><text x="304" y="238" class="sd-s">last Monday</text></g>
<g class="sd-n sd-client"><rect x="405" y="200" width="136" height="50" rx="12"/><text x="473" y="221" class="sd-t">PX-8</text><text x="473" y="238" class="sd-s">this Monday</text></g>
<path class="sd-e" d="M180,225 H234" marker-end="url(#dpc-a)"/>
<path class="sd-e" d="M372,225 H403" marker-end="url(#dpc-a)"/>
<g class="sd-n sd-guard"><rect x="10" y="264" width="170" height="50" rx="12"/><text x="95" y="285" class="sd-t">Singleton</text><text x="95" y="302" class="sd-s">one for everybody</text></g>
<g class="sd-n sd-client"><rect x="236" y="264" width="136" height="50" rx="12"/><text x="304" y="285" class="sd-t">PX- counter</text><text x="304" y="302" class="sd-s">the only one</text></g>
<path class="sd-e" d="M180,289 H234" marker-end="url(#dpc-a)"/>
</svg><figcaption>Five answers to one question: who decides what gets made?</figcaption></figure>

The word `new` is a small commitment. It names one exact class, and the line that says it can’t change its mind. These five patterns move that decision somewhere better.

### 1. Factory method

**The problem:** a parent class knows when it needs an object, but only its children know which one.

Every depot sends parcels out in the same way. A city depot uses a bike and a highway depot uses a truck. So the parent writes the steps, and leaves one method open for the children to fill in.

```java
interface Vehicle { String name(); }

abstract class Depot {
    abstract Vehicle newVehicle();
    String dispatch(String code) { return code + " leaves by " + newVehicle().name(); }
}

class CityDepot extends Depot {
    Vehicle newVehicle() { return () -> "bike"; }
}

class HighwayDepot extends Depot {
    Vehicle newVehicle() { return () -> "truck"; }
}

System.out.println(new CityDepot().dispatch("PX-7"));
System.out.println(new HighwayDepot().dispatch("PX-7"));
```

```text
PX-7 leaves by bike
PX-7 leaves by truck
```

**Where you’ve met it:** `iterator()` on any collection. Each collection decides which iterator to make.

**Watch out:** `List.of()` is often called a factory method too. It’s a static factory, which is a good habit but a different idea, because no subclass is choosing anything.

### 2. Abstract factory

**The problem:** several objects have to match each other.

A parcel sent abroad needs a label and a customs form. An Indian label with a German form is useless. An abstract factory makes the whole set, so you can’t mix them by accident.

```java
interface CountryKit {
    String label(String code);
    String customsForm(String code);
}

record IndiaKit() implements CountryKit {
    public String label(String code) { return code + " | PIN code"; }
    public String customsForm(String code) { return code + " | value in rupees"; }
}

record GermanyKit() implements CountryKit {
    public String label(String code) { return code + " | Postleitzahl"; }
    public String customsForm(String code) { return code + " | value in euros"; }
}

static String papers(CountryKit kit, String code) {
    return kit.label(code) + "\n" + kit.customsForm(code);
}

System.out.println(papers(new GermanyKit(), "PX-7"));
```

```text
PX-7 | Postleitzahl
PX-7 | value in euros
```

**Where you’ve met it:** a JDBC `Connection`. The statements it creates all belong to the same database driver.

**Watch out:** adding a country is easy. Adding a third document means changing every country, so use this when the set is settled.

### 3. Builder

**The problem:** an object has many parts, most of them optional.

A constructor with seven arguments is a guessing game. Was the fourth one `fragile` or `insured`? A builder gives each part its name, and checks the whole thing once at the end.

```java
record Booking(String from, String to, int kilos, boolean fragile) {
    static Builder from(String city) { return new Builder(city); }

    static class Builder {
        private final String from;
        private String to;
        private int kilos = 1;
        private boolean fragile;

        Builder(String from) { this.from = from; }
        Builder to(String city) { to = city; return this; }
        Builder kilos(int k) { kilos = k; return this; }
        Builder fragile() { fragile = true; return this; }

        Booking build() {
            if (to == null) throw new IllegalStateException("where to?");
            return new Booking(from, to, kilos, fragile);
        }
    }
}

System.out.println(Booking.from("Pune").to("Delhi").kilos(2).build());
```

```text
Booking[from=Pune, to=Delhi, kilos=2, fragile=false]
```

**Where you’ve met it:** `HttpRequest.newBuilder()`.

**Watch out:** with three fields that are all required, a record alone is clearer.

### 4. Prototype

**The problem:** the easiest way to describe a new object is “like that one, but different”.

A shop sends the same box every Monday. Instead of filling in the form again, copy last week’s and change one thing.

```java
record Shipment(String code, String to, List<String> items) {
    public Shipment { items = List.copyOf(items); }
    Shipment withCode(String newCode) { return new Shipment(newCode, to, items); }
}

var lastMonday = new Shipment("PX-7", "Delhi", List.of("books"));
System.out.println(lastMonday.withCode("PX-8"));
```

```text
Shipment[code=PX-8, to=Delhi, items=[books]]
```

**Where you’ve met it:** `Object.clone()`, which is best left alone, and copy constructors such as `new ArrayList<>(other)`.

**Watch out:** a copy can share its insides with the original. Here the list can’t be changed, so sharing is safe. If it could, changing the copy would quietly change last Monday.

### 5. Singleton

**The problem:** there must be one of something, and everybody must use the same one.

Tracking numbers are the usual example. In Java, the simplest safe singleton is an enum with one value.

```java
import java.util.concurrent.atomic.AtomicInteger;

enum TrackingNumbers {
    INSTANCE;
    private final AtomicInteger last = new AtomicInteger(7);
    String next() { return "PX-" + last.incrementAndGet(); }
}

System.out.println(TrackingNumbers.INSTANCE.next());
System.out.println(TrackingNumbers.INSTANCE.next());
```

```text
PX-8
PX-9
```

**Where you’ve met it:** `Runtime.getRuntime()`. Spring beans are singletons by default too, though [Spring means one per container](https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html), not one per program.

**Watch out:** this is the pattern I’d question hardest in a review. It’s a global variable in a good suit: any class can reach for it, and tests have to work around it. It’s also only “one” inside one running program. Start three copies of the service and you have three counters, all handing out PX-8. If a number has to be unique across the company, the database should own it.

<details class="fm-q"><summary>If singletons cause trouble, why are Spring’s singletons fine?</summary><div><p>Because the class doesn’t enforce it. Spring makes one object and passes it in through the constructor. Your class just receives a collaborator, so a test can pass in another one. You keep “only one” and lose “reach for it from anywhere”.</p></div></details>

## Structural: how things fit together

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 290" role="img" aria-label="Four wrappers. Adapter changes the shape around an old carrier. Decorator adds insurance around a basic price. Proxy controls access in front of a tracker. Facade hides addresses, vans and payments behind one desk." xmlns="http://www.w3.org/2000/svg"><defs><marker id="dpw-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<text x="215" y="22" class="sd-t">Adapter</text>
<text x="215" y="40" class="sd-s">changes the shape</text>
<g class="sd-n sd-client"><rect x="102" y="52" width="226" height="80" rx="14"/></g>
<text x="215" y="70" class="sd-el" text-anchor="middle">kilos to grams</text>
<path class="sd-e" d="M22,96 H100" marker-end="url(#dpw-a)"/>
<text x="60" y="88" class="sd-el" text-anchor="middle">caller</text>
<g class="sd-n sd-ext"><rect x="114.0" y="80" width="202.0" height="38" rx="12"/><text x="215" y="104" class="sd-t">Old carrier</text></g>
<text x="580" y="22" class="sd-t">Decorator</text>
<text x="580" y="40" class="sd-s">adds something</text>
<g class="sd-n sd-store"><rect x="467" y="52" width="226" height="80" rx="14"/></g>
<text x="580" y="70" class="sd-el" text-anchor="middle">+ insurance</text>
<path class="sd-e" d="M387,96 H465" marker-end="url(#dpw-a)"/>
<text x="425" y="88" class="sd-el" text-anchor="middle">caller</text>
<g class="sd-n sd-ext"><rect x="479.0" y="80" width="202.0" height="38" rx="12"/><text x="580" y="104" class="sd-t">Basic price</text></g>
<text x="215" y="166" class="sd-t">Proxy</text>
<text x="215" y="184" class="sd-s">controls each call</text>
<g class="sd-n sd-guard"><rect x="102" y="196" width="226" height="80" rx="14"/></g>
<text x="215" y="214" class="sd-el" text-anchor="middle">log, check, time</text>
<path class="sd-e" d="M22,240 H100" marker-end="url(#dpw-a)"/>
<text x="60" y="232" class="sd-el" text-anchor="middle">caller</text>
<g class="sd-n sd-ext"><rect x="114.0" y="224" width="202.0" height="38" rx="12"/><text x="215" y="248" class="sd-t">Tracker</text></g>
<text x="580" y="166" class="sd-t">Facade</text>
<text x="580" y="184" class="sd-s">hides a crowd</text>
<g class="sd-n sd-client"><rect x="467" y="196" width="226" height="80" rx="14"/></g>
<text x="580" y="214" class="sd-el" text-anchor="middle">booking desk</text>
<path class="sd-e" d="M387,240 H465" marker-end="url(#dpw-a)"/>
<text x="425" y="232" class="sd-el" text-anchor="middle">caller</text>
<g class="sd-n sd-ext"><rect x="479.0" y="224" width="63.333333333333336" height="38" rx="12"/><text x="510.667" y="248" class="sd-t">Checks</text></g>
<g class="sd-n sd-ext"><rect x="548.3333333333334" y="224" width="63.333333333333336" height="38" rx="12"/><text x="580" y="248" class="sd-t">Vans</text></g>
<g class="sd-n sd-ext"><rect x="617.6666666666667" y="224" width="63.333333333333336" height="38" rx="12"/><text x="649.333" y="248" class="sd-t">Pay</text></g>
</svg><figcaption>Four patterns that wrap something, for four different reasons.</figcaption></figure>

The parcel is booked. Now it meets other people’s systems, boxes inside boxes, and a price with extras. Most of these seven patterns put one object around another. What differs is the reason.

### 6. Adapter

**The problem:** two things should work together, but their shapes don’t match.

An older carrier has a class that takes grams and answers in paise. Our code speaks kilos and rupees, and we can’t change theirs.

```java
interface Carrier { int rupees(int kilos); }

class OldCarrier {
    long priceInPaise(long grams) { return grams * 9; }
}

record OldCarrierAdapter(OldCarrier old) implements Carrier {
    public int rupees(int kilos) { return (int) (old.priceInPaise(kilos * 1000L) / 100); }
}

Carrier carrier = new OldCarrierAdapter(new OldCarrier());
System.out.println(carrier.rupees(2));
```

```text
180
```

**Where you’ve met it:** `InputStreamReader`, which turns bytes into characters.

**Watch out:** an adapter should only translate. Once business rules move in, they’re hidden in the last place anyone will look.

### 7. Bridge

**The problem:** something varies in two directions at once.

Messages to customers can be normal or urgent. They can go by SMS or by email. With inheritance alone that makes four classes, and a third channel makes six. A bridge keeps the two directions apart and joins them with a field.

```java
interface Channel { String send(String text); }

abstract class Notice {
    protected final Channel channel;
    Notice(Channel channel) { this.channel = channel; }
    abstract String tell(String text);
}

class NormalNotice extends Notice {
    NormalNotice(Channel c) { super(c); }
    String tell(String text) { return channel.send(text); }
}

class UrgentNotice extends Notice {
    UrgentNotice(Channel c) { super(c); }
    String tell(String text) { return channel.send("URGENT: " + text); }
}

Channel sms = text -> "[sms] " + text;
Channel email = text -> "[email] " + text;
System.out.println(new UrgentNotice(sms).tell("PX-7 is late"));
System.out.println(new NormalNotice(email).tell("PX-7 has left"));
```

```text
[sms] URGENT: PX-7 is late
[email] PX-7 has left
```

**Where you’ve met it:** JDBC. Your code works with its interfaces while drivers for each database vary behind them.

**Watch out:** it’s easily confused with adapter. You design a bridge on purpose at the start. You add an adapter afterwards, because you have to.

### 8. Composite

**The problem:** a thing can contain more things like itself.

A box holds parcels, and sometimes other boxes. The van only wants to know the weight. With a composite, one parcel and a full box answer the same question.

```java
interface Load { int kilos(); }

record Parcel(String code, int kilos) implements Load {}

record Box(List<Load> inside) implements Load {
    public int kilos() { return 1 + inside.stream().mapToInt(Load::kilos).sum(); }
}

Load small = new Box(List.of(new Parcel("PX-7", 2), new Parcel("PX-8", 3)));
Load big = new Box(List.of(small, new Parcel("PX-9", 4)));
System.out.println(big.kilos());
```

```text
11
```

Nine kilos of parcels and two boxes of one kilo each.

**Where you’ve met it:** folders and files, and the tree of elements in a web page.

**Watch out:** never let a box contain itself, or the adding never stops.

### 9. Decorator

**The problem:** you want to add extras in any combination.

Insurance, gift wrap, weekend delivery. With a subclass for every mixture, three extras already need eight classes. A decorator wraps a price in another price and adds its own part.

```java
interface Quote { int rupees(); String words(); }

record Basic(int kilos) implements Quote {
    public int rupees() { return kilos * 12; }
    public String words() { return "delivery"; }
}

record Insured(Quote inner) implements Quote {
    public int rupees() { return inner.rupees() + 20; }
    public String words() { return inner.words() + " + insurance"; }
}

record GiftWrapped(Quote inner) implements Quote {
    public int rupees() { return inner.rupees() + 15; }
    public String words() { return inner.words() + " + gift wrap"; }
}

Quote quote = new GiftWrapped(new Insured(new Basic(2)));
System.out.println(quote.words() + " = " + quote.rupees());
```

```text
delivery + insurance + gift wrap = 59
```

**Where you’ve met it:** `new BufferedReader(new FileReader(file))`. The buffer is an extra around the reader.

**Watch out:** order can matter. Ten per cent off before insurance isn’t the same as ten per cent off after it.

### 10. Facade

**The problem:** a simple job needs five systems.

To book a parcel, somebody has to check the address, find a van, take the payment and print a label. The website shouldn’t know all that. A facade offers one method and keeps the order of the steps to itself.

```java
class Addresses { boolean known(String city) { return List.of("Pune", "Delhi").contains(city); } }
class Vans { String freeVan() { return "van 3"; } }
class Payments { String take(int rupees) { return "paid " + rupees; } }

class BookingDesk {
    private final Addresses addresses = new Addresses();
    private final Vans vans = new Vans();
    private final Payments payments = new Payments();

    String book(String city, int rupees) {
        if (!addresses.known(city)) return "we don't deliver to " + city;
        return vans.freeVan() + ", " + payments.take(rupees);
    }
}

System.out.println(new BookingDesk().book("Delhi", 59));
```

```text
van 3, paid 59
```

**Where you’ve met it:** SLF4J, whose name stands for Simple Logging Facade for Java.

**Watch out:** facades attract work. If yours has forty methods, it has become the system it was meant to hide.

### 11. Flyweight

**The problem:** a million objects, and most of them are the same.

A million parcels go to a few hundred cities. Each parcel needs its city’s name, region and depot, but it doesn’t need its own copy. Share one object for each city.

```java
record City(String name, String depot) {
    private static final Map<String, City> SHARED = new ConcurrentHashMap<>();
    static City of(String name) { return SHARED.computeIfAbsent(name, n -> new City(n, n + " North")); }
}

System.out.println(City.of("Delhi") == City.of("Delhi"));
System.out.println(new City("Delhi", "Delhi North") == City.of("Delhi"));
```

```text
true
false
```

**Where you’ve met it:** `Integer.valueOf()`, which shares the numbers from -128 to 127. That’s the trap in the piece on [enums and autoboxing](/stories/java-5-enums-autoboxing/).

**Watch out:** only share what never changes. And measure first, because memory is often fine without it.

### 12. Proxy

**The problem:** something has to happen around every call, and neither side should know.

Who may call this? How long did it take? Should it run in a transaction? A proxy has the same interface as the real object and stands in front of it. Java can even create one while the program runs.

```java
interface Tracker { String where(String code); }

static <T> T logged(Class<T> type, T real, List<String> log) {
    return type.cast(java.lang.reflect.Proxy.newProxyInstance(
        type.getClassLoader(), new Class<?>[] { type },
        (proxy, method, args) -> {
            log.add(method.getName() + " " + args[0]);
            return method.invoke(real, args);
        }));
}

var calls = new ArrayList<String>();
Tracker tracker = logged(Tracker.class, code -> code + " is in Agra", calls);
System.out.println(tracker.where("PX-7"));
System.out.println(calls);
```

```text
PX-7 is in Agra
[where PX-7]
```

**Where you’ve met it:** `@Transactional` in Spring. By default, Spring puts a proxy in front of your object to open and close the transaction.

**Watch out:** a proxy only sees calls that come through the front door. When one method calls another on the same object, [the call goes past the proxy](https://docs.spring.io/spring-framework/reference/core/aop/proxying.html), and with Spring’s default setup the second method’s `@Transactional` does nothing. Plenty of “the rollback didn’t work” bugs start here.

<details class="fm-q"><summary>Decorator and proxy look the same in code. How do you tell them apart?</summary><div><p>By intent, and by who knows. The caller builds a decorator on purpose, because they want the extra. With a proxy, the caller usually doesn’t know it’s there. A decorator adds to the answer, while a proxy decides whether, when or how the call happens.</p></div></details>

## Behavioural: who does what

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 330" role="img" aria-label="Four ways to pass work. Chain of responsibility: agent passes to manager, who passes to director. Observer: the van tells the customer, the shop and the dashboard. Mediator: three vans each talk only to the yard controller. State: booked moves to in van, then to delivered." xmlns="http://www.w3.org/2000/svg"><defs><marker id="dpt-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<text x="180" y="22" class="sd-t">Chain of responsibility</text>
<text x="180" y="40" class="sd-el" text-anchor="middle">pass it on until somebody can</text>
<g class="sd-n sd-guard"><rect x="20" y="76" width="78" height="34" rx="12"/><text x="59" y="98" class="sd-t">Agent</text></g>
<g class="sd-n sd-guard"><rect x="141" y="76" width="78" height="34" rx="12"/><text x="180" y="98" class="sd-t">Manager</text></g>
<g class="sd-n sd-guard"><rect x="262" y="76" width="78" height="34" rx="12"/><text x="301" y="98" class="sd-t">Director</text></g>
<path class="sd-e" d="M98,93 H139" marker-end="url(#dpt-a)"/>
<path class="sd-e" d="M219,93 H260" marker-end="url(#dpt-a)"/>
<text x="545" y="22" class="sd-t">Observer</text>
<text x="545" y="40" class="sd-el" text-anchor="middle">announce it, don’t ask who listens</text>
<g class="sd-n sd-store"><rect x="400" y="88" width="90" height="34" rx="12"/><text x="445" y="110" class="sd-t">Van late</text></g>
<g class="sd-n sd-client"><rect x="590" y="52" width="100" height="34" rx="12"/><text x="640" y="74" class="sd-t">Customer</text></g>
<g class="sd-n sd-client"><rect x="590" y="94" width="100" height="34" rx="12"/><text x="640" y="116" class="sd-t">Shop</text></g>
<g class="sd-n sd-client"><rect x="590" y="136" width="100" height="34" rx="12"/><text x="640" y="158" class="sd-t">Dashboard</text></g>
<path class="sd-e" d="M490,100 L588,70" marker-end="url(#dpt-a)"/>
<path class="sd-e" d="M490,105 L588,111" marker-end="url(#dpt-a)"/>
<path class="sd-e" d="M490,110 L588,152" marker-end="url(#dpt-a)"/>
<text x="180" y="196" class="sd-t">Mediator</text>
<text x="180" y="214" class="sd-el" text-anchor="middle">everyone talks to one controller</text>
<g class="sd-n sd-store"><rect x="20" y="226" width="78" height="34" rx="12"/><text x="59" y="248" class="sd-t">Van 1</text></g>
<g class="sd-n sd-store"><rect x="20" y="284" width="78" height="34" rx="12"/><text x="59" y="306" class="sd-t">Van 2</text></g>
<g class="sd-n sd-store"><rect x="262" y="255" width="78" height="34" rx="12"/><text x="301" y="277" class="sd-t">Van 3</text></g>
<g class="sd-n sd-guard"><rect x="141" y="255" width="78" height="34" rx="12"/><text x="180" y="277" class="sd-t">Yard</text></g>
<path class="sd-e" d="M98,243 L141,264 M98,301 L141,280 M219,272 H262"/>
<text x="545" y="196" class="sd-t">State</text>
<text x="545" y="214" class="sd-el" text-anchor="middle">what happens next depends on now</text>
<g class="sd-n sd-client"><rect x="385" y="255" width="88" height="34" rx="12"/><text x="429" y="277" class="sd-t">Booked</text></g>
<g class="sd-n sd-client"><rect x="501" y="255" width="88" height="34" rx="12"/><text x="545" y="277" class="sd-t">In van</text></g>
<g class="sd-n sd-client"><rect x="617" y="255" width="92" height="34" rx="12"/><text x="663" y="277" class="sd-t">Delivered</text></g>
<path class="sd-e" d="M473,272 H499" marker-end="url(#dpt-a)"/>
<path class="sd-e" d="M589,272 H615" marker-end="url(#dpt-a)"/>
<text x="486" y="248" class="sd-el" text-anchor="middle">scan</text>
<text x="602" y="248" class="sd-el" text-anchor="middle">scan</text>
</svg><figcaption>Four shapes of conversation. Most behavioural patterns are a variation on one of them.</figcaption></figure>

The parcel is moving. Now the questions are about people and messages. Who approves a refund? Who needs to know that the van is late? What can be undone? This is the biggest group, with eleven patterns.

### 13. Chain of responsibility

**The problem:** somebody should handle this, but the sender doesn’t know who.

A customer wants a refund. An agent can approve a small one. A bigger one goes up to a manager, then a director. Each person either handles it or passes it on.

```java
record Approver(String title, int limit, Approver next) {
    String approve(int rupees) {
        if (rupees <= limit) return title + " approves " + rupees;
        return next == null ? "nobody can approve " + rupees : next.approve(rupees);
    }
}

var director = new Approver("director", 50_000, null);
var manager = new Approver("manager", 5_000, director);
var agent = new Approver("agent", 500, manager);
System.out.println(agent.approve(59));
System.out.println(agent.approve(7_000));
System.out.println(agent.approve(90_000));
```

```text
agent approves 59
director approves 7000
nobody can approve 90000
```

**Where you’ve met it:** servlet filters, and the security filters in Spring.

**Watch out:** decide what happens when the chain runs out. Silence is the worst answer.

### 14. Command

**The problem:** you need to hold an action in your hand: queue it, log it, or undo it.

A method call is gone as soon as it happens. Turn it into an object, and you can keep it.

```java
interface Command { void run(); void undo(); }

record LoadParcel(List<String> van, String code) implements Command {
    public void run() { van.add(code); }
    public void undo() { van.remove(code); }
}

var van = new ArrayList<String>();
var done = new ArrayDeque<Command>();
for (String code : List.of("PX-7", "PX-8")) {
    Command c = new LoadParcel(van, code);
    c.run();
    done.push(c);
}
System.out.println(van);
done.pop().undo();
System.out.println(van);
```

```text
[PX-7, PX-8]
[PX-7]
```

**Where you’ve met it:** every `Runnable` you’ve handed to an executor.

**Watch out:** if you only need “run this later”, a lambda is enough. The class earns its place with undo, or when the command has to be saved and sent.

### 15. Interpreter

**The problem:** the rules change more often than the program.

The business wants to say “under five kilos and not fragile” without waiting for a release. Give each part of that sentence a small type, and work out the answer by walking through them.

```java
sealed interface Rule permits Under, Fragile, Not, And {}
record Under(int kilos) implements Rule {}
record Fragile() implements Rule {}
record Not(Rule rule) implements Rule {}
record And(Rule left, Rule right) implements Rule {}

static boolean matches(Rule rule, Booking b) {
    return switch (rule) {
        case Under u -> b.kilos() < u.kilos();
        case Fragile f -> b.fragile();
        case Not n -> !matches(n.rule(), b);
        case And a -> matches(a.left(), b) && matches(a.right(), b);
    };
}

Rule bikeCanCarry = new And(new Under(5), new Not(new Fragile()));
System.out.println(matches(bikeCanCarry, Booking.from("Pune").to("Delhi").kilos(2).build()));
System.out.println(matches(bikeCanCarry, Booking.from("Pune").to("Delhi").fragile().build()));
```

```text
true
false
```

**Where you’ve met it:** regular expressions, and the expressions in Spring annotations.

**Watch out:** you’ve just invented a language, and someone has to document it, test it and support it. When the rules grow up, look at a rules engine first.

### 16. Iterator

**The problem:** let people walk through your collection without showing them how it’s stored.

```java
record Route(String... stops) implements Iterable<String> {
    public Iterator<String> iterator() {
        return new Iterator<>() {
            private int at = 0;
            public boolean hasNext() { return at < stops.length; }
            public String next() {
                if (!hasNext()) throw new NoSuchElementException();
                return stops[at++];
            }
        };
    }
}

for (String stop : new Route("Pune", "Agra", "Delhi")) System.out.print(stop + " ");
```

```text
Pune Agra Delhi
```

**Where you’ve met it:** every `for (x : things)` loop. Java liked this pattern so much that it became part of the language in Java 5.

**Watch out:** you’ll rarely write one. Return `list.iterator()` or a stream, and move on.

### 17. Mediator

**The problem:** everybody is talking to everybody.

Five vans want two loading bays. If each van has to check with the other four, every new van makes it worse. Put one yard controller in the middle, and the vans only talk to that.

```java
class Yard {
    private final Deque<String> freeBays = new ArrayDeque<>(List.of("bay 1", "bay 2"));
    private final Deque<String> waiting = new ArrayDeque<>();

    String arrive(String van) {
        if (freeBays.isEmpty()) { waiting.add(van); return van + " waits"; }
        return van + " to " + freeBays.pop();
    }

    String leave(String bay) {
        if (waiting.isEmpty()) { freeBays.push(bay); return bay + " is free"; }
        return waiting.pop() + " to " + bay;
    }
}

var yard = new Yard();
System.out.println(yard.arrive("van 1") + ", " + yard.arrive("van 2") + ", " + yard.arrive("van 3"));
System.out.println(yard.leave("bay 1"));
```

```text
van 1 to bay 1, van 2 to bay 2, van 3 waits
van 3 to bay 1
```

**Where you’ve met it:** an `ExecutorService`. Tasks don’t find their own threads. The pool matches them.

**Watch out:** the knowledge doesn’t disappear, it gathers in one place. Keep the mediator to coordination, or it becomes the class that nobody dares to touch.

### 18. Memento

**The problem:** you want to go back, without opening up the object’s private parts.

The object writes its own snapshot. Others can keep it and hand it back, but they can’t look inside.

```java
class DeliveryPlan {
    private List<String> stops = new ArrayList<>();

    static final class Snapshot {
        private final List<String> stops;
        private Snapshot(List<String> stops) { this.stops = List.copyOf(stops); }
    }

    void add(String stop) { stops.add(stop); }
    Snapshot save() { return new Snapshot(stops); }
    void restore(Snapshot s) { stops = new ArrayList<>(s.stops); }
    public String toString() { return stops.toString(); }
}

var plan = new DeliveryPlan();
plan.add("Agra");
var saved = plan.save();
plan.add("Mumbai by mistake");
plan.restore(saved);
System.out.println(plan);
```

```text
[Agra]
```

**Where you’ve met it:** undo in any editor, and database savepoints, which are the same idea on a bigger scale.

**Watch out:** command and memento both give you undo. Command reverses the step. Memento puts back the whole picture. If a step is hard to reverse, take the picture.

### 19. Observer

**The problem:** when this happens, others need to know, and the list keeps growing.

The van is late. The customer wants a message, the shop wants an email, and the dashboard wants a red dot. The van shouldn’t have to know any of them.

```java
class VanStatus {
    private final List<Consumer<String>> listeners = new CopyOnWriteArrayList<>();
    void subscribe(Consumer<String> listener) { listeners.add(listener); }
    void late(String van) { listeners.forEach(x -> x.accept(van)); }
}

var status = new VanStatus();
status.subscribe(v -> System.out.println("tell customer: " + v + " is late"));
status.subscribe(v -> System.out.println("dashboard: " + v + " turns red"));
status.late("van 3");
```

```text
tell customer: van 3 is late
dashboard: van 3 turns red
```

**Where you’ve met it:** button clicks, and `@EventListener` in Spring. Java’s own `Observable` class has been [deprecated since Java 9](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Observable.html). The idea is fine. That class wasn’t.

**Watch out:** in this simple form, a slow listener holds up the rest, and one that throws an exception stops them. Forgotten listeners also keep objects in memory for ever.

### 20. State

**The problem:** what an object does depends on where it is in its life.

A scan means something different at each stage. Without this pattern, every method begins with the same pile of `if` statements. With it, each state knows what comes next.

```java
enum Stage {
    BOOKED { Stage scan() { return IN_VAN; } },
    IN_VAN { Stage scan() { return DELIVERED; } },
    DELIVERED { Stage scan() { throw new IllegalStateException("already delivered"); } };
    abstract Stage scan();
}

Stage stage = Stage.BOOKED;
stage = stage.scan();
System.out.println(stage);
stage = stage.scan();
System.out.println(stage);
try { stage.scan(); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
```

```text
IN_VAN
DELIVERED
already delivered
```

**Where you’ve met it:** order and payment flows in almost every business system, often under the name “state machine”.

**Watch out:** draw the picture first. If you can’t draw the states and arrows on one page, the code won’t save you.

### 21. Strategy

**The problem:** there are several ways to do one job, and you want to choose.

This is the one that our developer met at the start. Before Java 8 it took an interface and a class for each way. Now it’s often a map of lambdas.

```java
Map<String, IntUnaryOperator> prices = Map.of(
    "standard", kilos -> kilos * 12,
    "express", kilos -> kilos * 20 + 30);

System.out.println(prices.get("standard").applyAsInt(2));
System.out.println(prices.get("express").applyAsInt(2));
```

```text
24
70
```

**Where you’ve met it:** `Comparator`. You tell `sort` how to compare, and it does the rest.

**Watch out:** a strategy with only one way to do it is just a longer road to the same line.

<details class="fm-q"><summary>State and strategy have the same shape. Which is which?</summary><div><p>Ask who chooses and whether it changes by itself. With strategy, the caller picks one and the strategies don’t know about each other. With state, the object moves from one to the next as things happen, so each state does know its neighbours.</p></div></details>

### 22. Template method

**The problem:** the steps are always the same, but one of them differs.

Every delivery goes: arrive, hand over, record it. Only the hand-over changes. The parent fixes the order, and the child fills in the gap.

```java
abstract class Delivery {
    final String deliver(String code) { return "arrive, " + handOver(code) + ", record it"; }
    protected abstract String handOver(String code);
}

class ToDoor extends Delivery {
    protected String handOver(String code) { return "ask for a signature for " + code; }
}

class ToLocker extends Delivery {
    protected String handOver(String code) { return "lock " + code + " in and send the code"; }
}

System.out.println(new ToDoor().deliver("PX-7"));
System.out.println(new ToLocker().deliver("PX-7"));
```

```text
arrive, ask for a signature for PX-7, record it
arrive, lock PX-7 in and send the code, record it
```

**Where you’ve met it:** `HttpServlet`. It receives the request and calls your `doGet`.

**Watch out:** it uses inheritance, so a child gets one parent and everything that comes with it. Passing the varying step in as a lambda is often lighter. Spring’s `JdbcTemplate` keeps the name and takes that route.

### 23. Visitor

**The problem:** the types are settled, but people keep wanting new things done with them.

The firm has two kinds of stop, and that won’t change. This month finance wants the cost of each stop. Next month somebody wants the time. Visitor keeps each new operation in one place, outside the types.

```java
interface Stop { <R> R accept(StopVisitor<R> visitor); }
interface StopVisitor<R> { R door(Door d); R locker(Locker l); }

record Door(int floor) implements Stop {
    public <R> R accept(StopVisitor<R> visitor) { return visitor.door(this); }
}

record Locker(int size) implements Stop {
    public <R> R accept(StopVisitor<R> visitor) { return visitor.locker(this); }
}

class Minutes implements StopVisitor<Integer> {
    public Integer door(Door d) { return 4 + d.floor(); }
    public Integer locker(Locker l) { return 1; }
}

List<Stop> stops = List.of(new Door(3), new Locker(2));
System.out.println(stops.stream().mapToInt(s -> s.accept(new Minutes())).sum());
```

```text
8
```

That `accept` and `visitor` exchange exists because older Java couldn’t choose a method by the type inside a variable. Since Java 21, a sealed type and a switch do it directly, and the compiler still tells you if you’ve missed one.

```java
sealed interface Halt permits DoorHalt, LockerHalt {}
record DoorHalt(int floor) implements Halt {}
record LockerHalt(int size) implements Halt {}

static int minutes(Halt halt) {
    return switch (halt) {
        case DoorHalt d -> 4 + d.floor();
        case LockerHalt l -> 1;
    };
}

System.out.println(minutes(new DoorHalt(3)) + minutes(new LockerHalt(2)));
```

```text
8
```

**Where you’ve met it:** `Files.walkFileTree`, which takes a `FileVisitor`.

**Watch out:** it’s the mirror image of ordinary objects. New operations are cheap and new types are expensive. If the types still change every month, you have it the wrong way round. The pieces on [sealed classes](/stories/java-17-sealed-classes/) and [pattern matching](/stories/java-21-pattern-matching-switch/) go further.

PX-7 has arrived.

## What modern Java has swallowed

In 1996 Peter Norvig looked at the same 23 patterns and [found that 16 of them became simpler or invisible](https://norvig.com/design-patterns/) in more dynamic languages. Many patterns were filling a gap in the language. Java has been closing some of those gaps ever since.

| What Java added | What it did to the patterns |
|---|---|
| The for-each loop, Java 5 | Iterator: you use it daily and hardly ever write it |
| Enums, Java 5 | Singleton and simple state machines: a few safe lines |
| Lambdas, Java 8 | Strategy, command, observer: often no classes at all |
| Records, Java 16 | Prototype, composite, decorator: far less to type |
| Sealed types and switch, Java 17 and 21 | Visitor and interpreter: a switch that the compiler checks |

In words: the loop took iterator. Enums took the singleton and the small state machine. Lambdas took most of strategy, command and observer. Sealed types, with a switch, took most of visitor.

The structural patterns have hardly shrunk. Adapter, facade and proxy deal with boundaries between things that other people own, and no language feature will remove those.

## The same shapes, drawn larger

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 212" role="img" aria-label="Six patterns and their larger relatives. Facade and API gateway. Adapter and ports and adapters. Proxy and service sidecar. Observer and events on a topic. Command and message on a queue. Mediator and workflow engine." xmlns="http://www.w3.org/2000/svg"><defs><marker id="dps-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<text x="75" y="20" class="sd-t">In a program</text>
<text x="271" y="20" class="sd-t">In a system</text>
<text x="435" y="20" class="sd-t">In a program</text>
<text x="631" y="20" class="sd-t">In a system</text>
<g class="sd-n sd-client"><rect x="10" y="34" width="130" height="42" rx="12"/><text x="75" y="60" class="sd-t">Facade</text></g>
<g class="sd-n sd-edge"><rect x="190" y="34" width="162" height="42" rx="12"/><text x="271" y="60" class="sd-t">API gateway</text></g>
<path class="sd-e" d="M140,55 H188" marker-end="url(#dps-a)"/>
<g class="sd-n sd-client"><rect x="10" y="92" width="130" height="42" rx="12"/><text x="75" y="118" class="sd-t">Adapter</text></g>
<g class="sd-n sd-edge"><rect x="190" y="92" width="162" height="42" rx="12"/><text x="271" y="118" class="sd-t">Ports and adapters</text></g>
<path class="sd-e" d="M140,113 H188" marker-end="url(#dps-a)"/>
<g class="sd-n sd-client"><rect x="10" y="150" width="130" height="42" rx="12"/><text x="75" y="176" class="sd-t">Proxy</text></g>
<g class="sd-n sd-edge"><rect x="190" y="150" width="162" height="42" rx="12"/><text x="271" y="176" class="sd-t">Service sidecar</text></g>
<path class="sd-e" d="M140,171 H188" marker-end="url(#dps-a)"/>
<g class="sd-n sd-client"><rect x="370" y="34" width="130" height="42" rx="12"/><text x="435" y="60" class="sd-t">Observer</text></g>
<g class="sd-n sd-edge"><rect x="550" y="34" width="162" height="42" rx="12"/><text x="631" y="60" class="sd-t">Events on a topic</text></g>
<path class="sd-e" d="M500,55 H548" marker-end="url(#dps-a)"/>
<g class="sd-n sd-client"><rect x="370" y="92" width="130" height="42" rx="12"/><text x="435" y="118" class="sd-t">Command</text></g>
<g class="sd-n sd-edge"><rect x="550" y="92" width="162" height="42" rx="12"/><text x="631" y="118" class="sd-t">Message on a queue</text></g>
<path class="sd-e" d="M500,113 H548" marker-end="url(#dps-a)"/>
<g class="sd-n sd-client"><rect x="370" y="150" width="130" height="42" rx="12"/><text x="435" y="176" class="sd-t">Mediator</text></g>
<g class="sd-n sd-edge"><rect x="550" y="150" width="162" height="42" rx="12"/><text x="631" y="176" class="sd-t">Workflow engine</text></g>
<path class="sd-e" d="M500,171 H548" marker-end="url(#dps-a)"/>
</svg><figcaption>The same six ideas, before and after the network arrives.</figcaption></figure>

These patterns were written for objects inside one program. Draw them larger and you’ll recognise a good part of a modern architecture. The likeness isn’t exact, but it’s a useful way to think.

- **Facade** becomes an API gateway: one front door, many services behind it.
- **Adapter** becomes the edge of a hexagonal architecture. The [recommendation engine story](/stories/recommendation-engine-rules-or-model-drools-kafka/) shows a design where the business rules never learn that Kafka exists.
- **Proxy** becomes a sidecar that handles security and retries beside a service.
- **Observer** becomes events on a topic, with readers that the sender has never met.
- **Command** becomes a message on a queue, saved until someone can do it.
- **Mediator** becomes a workflow engine that tells each service when to act.

One thing changes when they grow: **the network arrives**. An observer in one program is told once, straight away. A Kafka consumer may hear late, or twice. A command on a queue may run again after a crash. So the larger version always needs an answer to three extra questions. What if it’s slow? What if it happens twice? What if it never comes?

The choice between observer and mediator grows with them. With events, each service reacts by itself, which is loose and hard to follow. With a workflow, one place knows the whole story, which is clear and easy to overload. Architects call these choreography and orchestration. It’s the same trade you saw between the yard controller and the late van.

## Before you add one

Next time a pattern comes up in a review, ask four questions.

1. **What varies?** Name it in plain words. If nobody can, there’s nothing to make flexible yet.
2. **What’s the second case?** A real one, with a date, counts. “We might need it” doesn’t.
3. **Who pays?** Every pattern adds a step for the next reader. Will they understand why it’s there?
4. **What does the plain version look like?** Write it down beside the clever one. Sometimes that ends the discussion.

Removing a pattern counts as design too. If a factory has made the same object for three years, take it out.

## Explain it in your own words

<details class="fm-q"><summary>What are the three groups, and what does each one decide?</summary><div><p>Creational patterns decide how objects are made. Structural patterns decide how they fit together. Behavioural patterns decide how they share work and talk to each other. There are five, seven and eleven of them.</p></div></details>
<details class="fm-q"><summary>When would you choose abstract factory over factory method?</summary><div><p>When you need several objects that must match, such as a label and a customs form for the same country. A factory method makes one kind of object and lets a subclass choose which.</p></div></details>
<details class="fm-q"><summary>Why can a <code>@Transactional</code> method seem to be ignored?</summary><div><p>With Spring’s default setup, a proxy opens the transaction. If another method on the same object calls it directly, the call never passes the proxy. Move the method to another bean, or start the transaction at the outer method.</p></div></details>
<details class="fm-q"><summary>How do observer and mediator differ?</summary><div><p>An observer announces something and doesn’t know who listens. A mediator knows all the parties and decides what each does next.</p></div></details>
<details class="fm-q"><summary>Why is singleton the most criticised of the 23?</summary><div><p>Because it mixes two ideas: having one object, and letting any code reach it. The second hides what a class depends on and makes tests awkward. Passing the one object in keeps the first idea without the second.</p></div></details>
<details class="fm-q"><summary>What’s a sign that a pattern should be removed?</summary><div><p>It was added for a second case that never came. One implementation, one caller and several files between them usually means that the plain version would be easier to change.</p></div></details>
