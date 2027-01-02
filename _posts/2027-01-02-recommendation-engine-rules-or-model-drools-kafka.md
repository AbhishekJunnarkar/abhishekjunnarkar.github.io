---
title: "Recommendation Engine with Kafka: What Can Driving Lessons Tell a Bank?"
subtitle: "Ten everyday spending patterns, and the architecture that turns payment events into suggestions: assumptions, design patterns and decision records included."
date: 2027-01-02
series: system-design
tags: ["System design", "Architecture", "Kafka", "Hexagonal architecture", "Serverless", "Drools"]
description: "A Kafka recommendation engine design for a bank: payment events, rules, an outbox and serverless consumers, with ten use cases, assumptions, design patterns and ADRs."
full_text: true
hook: >-
  Ravi pays for a driving lesson every Saturday. In March he pays for a driving test, and then the lessons stop. Nobody at his bank has spoken to him, but his account suggests that he may soon need a car, and insurance before he drives it. A useful suggestion would reach him within the month. Six months later, it’s an advert for something he already has.
questions:
  - q: "How does a change in a database start a serverless app?"
    a: "A change reader follows the database’s own log and publishes each new suggestion to Kafka. The cloud platform reads the topic and runs the app with a batch of suggestions."
  - q: "Why put Kafka between the database and the apps?"
    a: "The rules engine publishes a suggestion once and doesn’t need to know who reads it. Each app reads at its own pace, and a new one can be added without changing the engine."
  - q: "What stops a customer getting the same suggestion twice?"
    a: "Each suggestion has its own ID. The app records the IDs it has handled and ignores a repeat."
burning: "If you could launch only one of the ten, which would it be?"
plot: >-
  We’ll start with ten patterns like Ravi’s. Then we’ll design the system behind his suggestion: what it assumes, how payments travel through Kafka, which decisions shaped it and what happens when something breaks.
climax: >-
  **Travel insurance.** The booking is a clear sign, and the customer needs cover by a known date. If the guess is wrong, the cost is one message they didn’t need. It’s also easy to measure, because you know within weeks whether people bought it. Ravi’s driving lessons would come next. The baby shop would come last, and only for customers who had told the bank themselves.
---

## Ten patterns in everyday spending

A bank sees what its customers pay for. Most payments mean nothing by themselves, but a few of them together can hint at what comes next.

1. **The driving lessons stop.** Weekly lessons, a test fee, then nothing. The customer may have passed. Suggest a car loan and car insurance.
2. **The new home is in an earthquake zone.** The address sits near a fault line, a volcano or a river that floods. Suggest home insurance that covers that risk, because basic cover may leave it out.
3. **The baby shop appears.** A cot, a pushchair, then nappies every week. Suggest a child’s savings account and a look at life insurance.
4. **Flights, then a hotel.** Two bookings abroad in one week. Suggest travel insurance, and a card that doesn’t charge for spending overseas.
5. **The rent is never late.** The same amount on the same day, for years. Suggest a talk about a first mortgage.
6. **A vet, then pet food.** A first vet’s bill and a monthly order. Suggest pet insurance.
7. **University fees.** A first payment to a university, or to a student hall. Suggest a student account and cover for a laptop and a bike.
8. **Money that never moves.** A large balance has sat in a current account for months. Suggest savings, or a talk about investing.
9. **Customers on a personal account.** Small payments arrive every week from many different people. Suggest a business account and liability insurance.
10. **The garage, again.** A third repair bill this year. Suggest breakdown cover, or a loan for a newer car.

Each of these is a guess. Ravi’s lessons may have stopped because he passed, because he gave up or because he moved house. So the wording should leave room for that. “Thinking of getting a car?” is fine. “Congratulations on passing!” isn’t.

## Where this comes from

At Cognizant I worked on a recommendation engine for a banking client. Business rules in Drools made the decisions, and the results went to downstream systems through Apache Kafka. It had a hexagonal architecture, which kept the business logic apart from the technology around it. It went into production and was enhanced over two years.

The general approach here draws on that work. The ten patterns, the rules in them, the numbers, the code and the decision records are my own, made up for this article. I’ve left out the client’s details.

## What I’d assume, and check first

A design rests on things nobody has proved yet. I’d write these down and ask the bank to correct them.

- **Payment events exist.** The payment systems can publish each completed payment, with its own ID. If they can’t, that becomes the first piece of work.
- **The size is modest.** Say one million customers making two payments a day. That’s two million a day, or about 23 a second, and perhaps 230 at a busy moment.
- **Minutes are fine.** Nobody needs a suggestion within a second of paying.
- **Payments come first.** If this system is down, every payment still goes through.
- **Consent is known.** There is one trusted place to ask whether a customer allows marketing.
- **A lost suggestion is a pity. A repeated one is a nuisance. One sent after an opt-out is a breach.** That order decides where the effort goes.

The size matters for an honest reason. At 23 a second, speed is no argument for Kafka. If I choose it, I need a better one.

## Payment events through Kafka

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 282" role="img" aria-label="Payment systems publish to a Kafka payments topic. The rules read it and save each suggestion and an outgoing message in a database. A change reader publishes the message to a second Kafka topic for suggestions. Four serverless apps, for car, home, travel and savings, read that topic." xmlns="http://www.w3.org/2000/svg"><defs><marker id="re-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="8" y="8" width="128" height="58" rx="12"/><text x="72" y="33" class="sd-t">Bank systems</text><text x="72" y="50" class="sd-s">take payments</text></g>
<g class="sd-n sd-store"><rect x="152" y="8" width="128" height="58" rx="12"/><text x="216" y="33" class="sd-t">Payments</text><text x="216" y="50" class="sd-s">Kafka topic</text></g>
<g class="sd-n sd-guard"><rect x="296" y="8" width="128" height="58" rx="12"/><text x="360" y="33" class="sd-t">Rules</text><text x="360" y="50" class="sd-s">look for a pattern</text></g>
<g class="sd-n sd-store"><rect x="440" y="8" width="128" height="58" rx="12"/><text x="504" y="33" class="sd-t">Database</text><text x="504" y="50" class="sd-s">suggestion, outbox</text></g>
<g class="sd-n sd-edge"><rect x="584" y="8" width="128" height="58" rx="12"/><text x="648" y="33" class="sd-t">Change reader</text><text x="648" y="50" class="sd-s">reads the log</text></g>
<path class="sd-e" d="M136,37 H150" marker-end="url(#re-a)"/>
<path class="sd-e" d="M280,37 H294" marker-end="url(#re-a)"/>
<path class="sd-e" d="M424,37 H438" marker-end="url(#re-a)"/>
<path class="sd-e" d="M568,37 H582" marker-end="url(#re-a)"/>
<path class="sd-e" d="M648,66 V94" marker-end="url(#re-a)"/>
<g class="sd-n sd-store"><rect x="584" y="96" width="128" height="58" rx="12"/><text x="648" y="121" class="sd-t">Suggestions</text><text x="648" y="138" class="sd-s">Kafka topic</text></g>
<path class="sd-e" d="M639,154 V182 H81"/>
<path class="sd-e" d="M81,182 V210" marker-end="url(#re-a)"/>
<path class="sd-e" d="M267,182 V210" marker-end="url(#re-a)"/>
<path class="sd-e" d="M453,182 V210" marker-end="url(#re-a)"/>
<path class="sd-e" d="M639,182 V210" marker-end="url(#re-a)"/>
<g class="sd-n sd-ext"><rect x="8" y="212" width="146" height="58" rx="12"/><text x="81" y="237" class="sd-t">Car</text><text x="81" y="254" class="sd-s">serverless app</text></g>
<g class="sd-n sd-ext"><rect x="194" y="212" width="146" height="58" rx="12"/><text x="267" y="237" class="sd-t">Home</text><text x="267" y="254" class="sd-s">serverless app</text></g>
<g class="sd-n sd-ext"><rect x="380" y="212" width="146" height="58" rx="12"/><text x="453" y="237" class="sd-t">Travel</text><text x="453" y="254" class="sd-s">serverless app</text></g>
<g class="sd-n sd-ext"><rect x="566" y="212" width="146" height="58" rx="12"/><text x="639" y="237" class="sd-t">Savings</text><text x="639" y="254" class="sd-s">serverless app</text></g>
</svg><figcaption>Two Kafka topics with a database between them, drawn for this article.</figcaption></figure>

The payment systems publish each payment to a Kafka topic and carry on. They don’t wait for anything downstream.

The rules read that topic and keep a short history for each customer, holding only the payments a rule needs. For Ravi, they look for at least six lessons, a test fee, and no lesson for three weeks.

That last condition needs care, because silence doesn’t send an event. When the test fee arrives, the engine notes a date to look again. A daily job picks up the dates that are due.

When the pattern is complete, the engine saves a suggestion. The record holds its ID, the rule and its version, the payments that matched and a date when it expires. If Ravi calls to ask why he was contacted, the person who answers can tell him.

Now an app has to hear about it. The engine could save the record and then send a message to Kafka. But if it stops between the two steps, the database says Ravi has a suggestion and no app ever finds out.

So the engine writes the suggestion and the outgoing message in one database transaction. Either both are saved or neither is. A change reader such as [Debezium](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html) follows the database’s log, sees the new message and publishes it to a second topic.

The apps are serverless functions, one for each product area. On AWS, [Lambda reads the Kafka topic itself](https://docs.aws.amazon.com/lambda/latest/dg/with-kafka.html) and calls the function with a batch of messages. The car team’s function picks up Ravi’s suggestion. The home, travel and savings functions read the same topic in their own [consumer groups](https://kafka.apache.org/44/design/design/) and skip it, because it isn’t for them.

## Keeping the rules away from Kafka

The rules are the part the bank cares about. Kafka and the database are only how facts get in and results get out. If the two are mixed, nobody can test a rule without starting a broker.

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 246" role="img" aria-label="The rules sit in a hexagon in the middle. On the left, a Kafka reader, a daily job and a replay test call the rules. On the right, the rules use a database, a consent check or a test copy with no outbox. Every connection goes through an adapter." xmlns="http://www.w3.org/2000/svg"><defs><marker id="hx-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-guard"><polygon points="292,24 428,24 486,123 428,222 292,222 234,123" fill="#fff5e4" stroke="#d99a3a" stroke-width="1.5"/><text x="360" y="112" class="sd-t">The rules</text><text x="360" y="131" class="sd-s">find patterns, decide,</text><text x="360" y="147" class="sd-s">give reasons</text></g>
<g class="sd-n sd-client"><rect x="8" y="8" width="150" height="58" rx="12"/><text x="83" y="33" class="sd-t">Kafka reader</text><text x="83" y="50" class="sd-s">new payments</text></g>
<g class="sd-n sd-client"><rect x="8" y="94" width="150" height="58" rx="12"/><text x="83" y="119" class="sd-t">Daily job</text><text x="83" y="136" class="sd-s">dates now due</text></g>
<g class="sd-n sd-client"><rect x="8" y="180" width="150" height="58" rx="12"/><text x="83" y="205" class="sd-t">Replay test</text><text x="83" y="222" class="sd-s">old payments</text></g>
<g class="sd-n sd-store"><rect x="562" y="8" width="150" height="58" rx="12"/><text x="637" y="33" class="sd-t">Database</text><text x="637" y="50" class="sd-s">history, suggestions</text></g>
<g class="sd-n sd-store"><rect x="562" y="94" width="150" height="58" rx="12"/><text x="637" y="119" class="sd-t">Consent check</text><text x="637" y="136" class="sd-s">asks who allows it</text></g>
<g class="sd-n sd-store"><rect x="562" y="180" width="150" height="58" rx="12"/><text x="637" y="205" class="sd-t">Test copy</text><text x="637" y="222" class="sd-s">no outbox</text></g>
<path class="sd-e" d="M158,37 H282" marker-end="url(#hx-a)"/>
<path class="sd-e" d="M158,123 H232" marker-end="url(#hx-a)"/>
<path class="sd-e" d="M158,209 H282" marker-end="url(#hx-a)"/>
<path class="sd-e" d="M438,37 H560" marker-end="url(#hx-a)"/>
<path class="sd-e" d="M486,123 H560" marker-end="url(#hx-a)"/>
<path class="sd-e" d="M438,209 H560" marker-end="url(#hx-a)"/>
</svg><figcaption>The rules in the middle, with an adapter for each thing outside. Arrows show who calls whom.</figcaption></figure>

[Hexagonal architecture](https://alistair.cockburn.us/hexagonal-architecture), also called ports and adapters, draws a line between them. The rules sit inside. They say what they need through a port, which is an interface they own, such as “save this suggestion”. An adapter outside does the work with a real database.

It works the same way on the other side. The Kafka reader turns a message into a plain payment and hands it to the rules. The daily job and the replay test use the same way in. The rules can’t tell which one called them.

Here is Ravi’s rule as plain Java. In the full design, Drools would hold the condition, but the shape is the same.

```java
import java.time.LocalDate;
import java.util.List;

interface Suggestions {                       // the port
    void save(String id, String customer, String offer);
}

class DrivingRule {
    private final Suggestions suggestions;

    DrivingRule(Suggestions suggestions) {
        this.suggestions = suggestions;
    }

    void check(String customer, List<LocalDate> lessons,
               LocalDate testFee, LocalDate today) {
        LocalDate threeWeeksAgo = today.minusWeeks(3);
        boolean enough = lessons.size() >= 6;
        boolean stopped = lessons.stream()
                .noneMatch(day -> day.isAfter(threeWeeksAgo));
        if (enough && stopped && testFee != null) {
            String id = customer + "-driving-" + testFee;
            suggestions.save(id, customer, "car insurance");
        }
    }
}
```

Nothing in `DrivingRule` mentions Kafka or a database. A test can pass in a few dates and a one-line `Suggestions` that prints what it’s given. In production, the adapter behind that interface writes to the database and the outbox.

That makes three things easier here. A product owner’s examples can run as tests in seconds. A replay can use a test copy in place of the real database, so it can’t contact anybody. And if ADR 1 is ever reversed, the nightly job becomes one more adapter and the rules stay as they are.

The price is extra interfaces and code that copies data from one shape to another. For a function that does one small thing, I wouldn’t bother.

<details class="fm-q"><summary>Is this the same as onion architecture?</summary><div><p>Nearly. In both, the business logic is at the centre and dependencies point inwards. Alistair Cockburn’s hexagonal article from 2005 is about the edge: how the outside connects through ports and adapters. <a href="https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/">Jeffrey Palermo’s onion architecture</a>, from 2008, also describes layers inside the core, with the domain model in the middle. Many teams use the two names for the same thing, so I’d ask what they mean by it.</p></div></details>

## The design patterns, and why each is there

I wouldn’t add a pattern to a diagram unless I could name the problem it solves. These are the ones this design needs:

| Pattern | The problem it solves here |
|---|---|
| Hexagonal architecture | The rules can be tested and changed without Kafka or a database. |
| Publish and subscribe | A new product app can join without a change to the engine. |
| Transactional outbox | A saved suggestion can’t go missing before it is published. |
| Change data capture | The outbox reaches Kafka without the engine polling or waiting. |
| Materialised view | The rules read a small customer history, not the payment systems. |
| Idempotent consumer | A repeated message has no second effect. |
| Dead letter topic | One broken message can’t hold up the ones behind it. |
| Circuit breaker | If the messaging service is down, the apps stop calling it for a while. |

I’ve written about two of them separately: [the idempotent consumer](/stories/idempotent-consumer-in-python/) and [circuit breakers](/field-manual/circuit-breakers/).

## The decisions, written down

Patterns say how. An architecture decision record, or ADR, says why, and what we gave up. Here is the first one in full.

**ADR 1: Carry payments and suggestions through Kafka**

- **Status:** proposed.
- **Context:** several product teams need the same suggestions, and they release, and fail, at different times.
- **Options:** direct calls, a queue for each app, a nightly file, or Kafka.
- **Decision:** use Kafka topics, with the customer as the message key.
- **What we gain:** each team can join, fall behind or read again without asking anybody.
- **What it costs:** somebody has to run Kafka and own the message formats. Repeats are normal, so every reader must handle them.
- **Review it when:** only one app is reading the topic.

The other four are shorter. Open any that you’d challenge.

<details class="fm-q"><summary>ADR 2: Use an outbox, not a second write or a trigger</summary><div><p><strong>Decision:</strong> save the outgoing message in the same transaction as the suggestion, and let a change reader publish it. <strong>Instead of:</strong> writing to the database and then to Kafka, which can stop halfway, or a database trigger that calls a function, which can slow every save. <strong>The cost:</strong> the change reader is one more thing to run and watch. If it stops, suggestions wait, and on some databases the log keeps growing until it is back.</p></div></details>

<details class="fm-q"><summary>ADR 3: Run the product apps as serverless functions</summary><div><p><strong>Decision:</strong> each product team owns one function that Lambda runs when messages arrive. <strong>Instead of:</strong> containers that run all day for a small, uneven flow of suggestions. <strong>The cost:</strong> less control over timing, and many copies may start together and use up the database’s connections, so the number of copies needs a limit. The rules engine itself reads payments all day, so I’d run that in containers.</p></div></details>

<details class="fm-q"><summary>ADR 4: Use one suggestions topic for every product</summary><div><p><strong>Decision:</strong> all suggestions share a topic, and each app skips what isn’t for it. <strong>Instead of:</strong> a topic for each product, which means a new topic and new routing every time one is added. <strong>The cost:</strong> every team can read every suggestion. The message therefore carries no payment details, only the customer, the offer and the IDs. If the privacy team still objects, I’d split the topic.</p></div></details>

<details class="fm-q"><summary>ADR 5: Let rules decide, not a model</summary><div><p><strong>Decision:</strong> write each pattern as a rule. Eligibility rules remove what a customer can’t have or has refused, and suggestion rules choose from what’s left. <strong>Instead of:</strong> a trained model. All ten patterns fit in a sentence, so a product owner can read and correct them, and the bank can explain each result. <strong>The cost:</strong> rules only find what somebody thought of. A model could rank suggestions later, inside the limits that the rules set.</p></div></details>

## What the app does before it sends anything

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 98" role="img" aria-label="Five steps in a row. A suggestion arrives, the app checks whether it was seen before, whether it is still current and whether the customer allows it, and only then sends it." xmlns="http://www.w3.org/2000/svg"><defs><marker id="rs-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-store"><rect x="8" y="20" width="128" height="58" rx="12"/><text x="72" y="45" class="sd-t">Suggestion</text><text x="72" y="62" class="sd-s">from Kafka</text></g>
<g class="sd-n sd-guard"><rect x="152" y="20" width="128" height="58" rx="12"/><text x="216" y="45" class="sd-t">Seen before?</text><text x="216" y="62" class="sd-s">check its ID</text></g>
<g class="sd-n sd-guard"><rect x="296" y="20" width="128" height="58" rx="12"/><text x="360" y="45" class="sd-t">Still current?</text><text x="360" y="62" class="sd-s">check the database</text></g>
<g class="sd-n sd-guard"><rect x="440" y="20" width="128" height="58" rx="12"/><text x="504" y="45" class="sd-t">Allowed?</text><text x="504" y="62" class="sd-s">check the consent</text></g>
<g class="sd-n sd-ext"><rect x="584" y="20" width="128" height="58" rx="12"/><text x="648" y="45" class="sd-t">Send</text><text x="648" y="62" class="sd-s">and record it</text></g>
<path class="sd-e" d="M136,49 H150" marker-end="url(#rs-a)"/>
<path class="sd-e" d="M280,49 H294" marker-end="url(#rs-a)"/>
<path class="sd-e" d="M424,49 H438" marker-end="url(#rs-a)"/>
<path class="sd-e" d="M568,49 H582" marker-end="url(#rs-a)"/>
</svg><figcaption>Three checks before anything reaches a customer. If any of them fails, the app stops there.</figcaption></figure>

A message saying “suggest car insurance to Ravi” isn’t permission to contact him. The app makes three checks first: has it handled this ID before, is the suggestion still current, and does the customer allow marketing?

The second and third checks look at the database now, not at what was true when the message was written. Ravi may have bought insurance this morning or opted out last night.

The rules are in Java because Drools runs there. The function is in Python, which usually starts faster on Lambda and needs less code for a job this small. Kafka lets the two sides differ, as long as they agree on the message format.

Here is the core of the function. `act_on` makes the decision and knows nothing about Kafka. `handler` is the adapter that unpacks the messages. The event has the same shape as the one Lambda sends, cut down to the parts we need. I’ve left out the step that skips other teams’ suggestions.

```python
import base64, json

handled, current, allows = set(), {"s1", "s2", "s4"}, {"ravi", "meera"}

def act_on(suggestion):
    sid, who = suggestion["id"], suggestion["customer"]
    if sid in handled:
        return "already handled"
    if sid not in current:
        return "no longer current"
    if who not in allows:
        return "customer said no"
    message = f"send {suggestion['offer']} to {who}"
    handled.add(sid)
    return message

def handler(event, context=None):
    failed = []
    for partition, records in event["records"].items():
        for r in records:
            try:
                print(act_on(json.loads(base64.b64decode(r["value"]))))
            except Exception as problem:
                print("failed:", type(problem).__name__)
                where = {"partition": partition, "offset": r["offset"]}
                failed.append({"itemIdentifier": where})
    return {"batchItemFailures": failed}
```

Five messages arrive: a good one, a repeat of it, one for a customer who has opted out, one that’s out of date, and one with a missing field.

```python
def record(offset, **suggestion):
    value = base64.b64encode(json.dumps(suggestion).encode())
    return {"offset": offset, "value": value}

event = {"records": {"suggestions-0": [
    record(10, id="s1", customer="ravi", offer="car insurance"),
    record(11, id="s1", customer="ravi", offer="car insurance"),
    record(12, id="s2", customer="anil", offer="pet insurance"),
    record(13, id="s3", customer="meera", offer="travel insurance"),
    record(14, id="s4", customer="meera"),
]}}
print(handler(event))
```

```text
send car insurance to ravi
already handled
customer said no
no longer current
failed: KeyError
{'batchItemFailures': [{'itemIdentifier': {'partition': 'suggestions-0', 'offset': 14}}]}
```

Only one message goes out. The last line tells Lambda which record failed, so [it can retry that one](https://docs.aws.amazon.com/lambda/latest/dg/kafka-retry-configurations.html) and not the other four.

The sets in this example stand in for database tables, which would sit behind ports of their own. A real function can’t keep its list of handled IDs in memory, because the next batch may run in a different copy of it.

## Order, repeats, replay and recovery

Any design for payment events has to answer four questions. They’re the first things I’d test.

**What keeps events in order?** Kafka keeps order within a partition, and using the customer as the key puts all of Ravi’s payments in the same one. Adding partitions later can move customers, so I’d choose the number with room to grow. A payment can still arrive late, so the rules go by the payment date and not by when it turned up.

**What happens when an event is repeated?** Lambda processes each event [at least once](https://docs.aws.amazon.com/lambda/latest/dg/with-kafka.html), so repeats will come. The apps check the suggestion’s ID, and the rules check the payment’s ID. One gap remains: a function can send the message and stop before it records the ID. Passing the same ID to the service that sends messages lets that service refuse the repeat.

**Can we read the events again?** Yes, for as long as Kafka keeps them. That is how I’d test a rule change: run the new version over past payments and list every customer whose result differs. But a replay must never contact anybody. The test run uses its own consumer group and writes to a separate table with no outbox. If we have to rebuild the real table, each suggestion’s ID is made from the customer, the rule and the payment that completed the pattern. The same payments then give the same IDs, and the apps ignore them.

**How do we recover?** An app that was down carries on from the last position it recorded. One broken message is different. By default, Lambda [retries a failed batch without a limit](https://docs.aws.amazon.com/lambda/latest/dg/kafka-retry-configurations.html) while the rest of that partition waits. I’d set a limit, move what still fails to a dead letter topic and make one team responsible for reading it. If Kafka itself is lost, the database still holds every suggestion, so the ones that haven’t expired can be published again.

I’d watch three numbers from the first day: how far behind each reader is, how many messages are in the dead letter topic, and the time from a completed pattern to a sent suggestion.

Four apps reading one topic also means four teams relying on one message format. A contract test, with a tool such as [Spring Cloud Contract](https://docs.spring.io/spring-cloud-contract/reference/getting-started/introducing-spring-cloud-contract.html), fails the engine’s build if a change would break one of them.

## More questions about the design

<details class="fm-q"><summary>What if two rules disagree?</summary><div><p>Drools puts every rule that matches on an agenda, and one with a higher salience runs first. I’d use that sparingly, because long chains of priorities are hard to follow. It’s better to write conditions that don’t overlap.</p></div></details>

<details class="fm-q"><summary>How do you change a rule safely?</summary><div><p>Give each rule a version. Run the old and new versions over the same recorded cases, go through the differences with the business, and keep a way back to the old one.</p></div></details>

<details class="fm-q"><summary>What if only half of a batch gets sent?</summary><div><p>Record the result for each customer. Retry only the failures, with a limit, and set the rest aside for somebody to check. The ID on each suggestion stops a retry from sending it twice.</p></div></details>

<details class="fm-q"><summary>What if a customer withdraws consent?</summary><div><p>Check consent just before each send. A suggestion may have been waiting in Kafka since the customer changed their mind. Switching notifications off should be as easy as switching them on.</p></div></details>

<details class="fm-q"><summary>Why Kafka and not a queue such as SQS?</summary><div><p>A queue hands each message to one worker, which deletes it when the job is done. Kafka keeps messages for a set time, so several teams can read the same ones, and read them again. With one reader and no need to replay, I’d choose the queue.</p></div></details>

## What a bank can work out and shouldn’t use

Look at the ten again. A test fee is harmless. A run of baby shop payments could tell the bank about a pregnancy before the family knows, or remind somebody of one they lost.

In Europe, customers can [object to profiling for direct marketing](https://gdpr-info.eu/art-21-gdpr/) at any time, and the bank then has to stop. Some data, including [data about health](https://gdpr-info.eu/art-9-gdpr/), has much stricter limits. Payments to a clinic can reveal exactly that.

I’d settle these before writing any rules:

- Keep a list of payment types that no rule may use, such as clinics, charities, places of worship and unions. Remove them before the rules run.
- For sensitive life events, wait for the customer to say something, such as asking about a child’s account.
- Limit how many suggestions one person can get in a month, across all the apps together.
- Suggest a loan only after checking that it could suit the person. Somebody with a third garage bill may already be short of money.

The legal detail depends on the country, so this list is a starting point for the conversation with the bank’s privacy team.

## When I wouldn’t build this

If there’s one product and one app, Kafka is a lot to run for very little. A nightly job that reads the database and sends a list would do.

Even with ten, most of these patterns unfold over weeks. Ravi doesn’t need an answer within a second. Kafka earns its place through separate teams, events that can be read again and room for an eleventh idea. If a bank doesn’t need those, the nightly job is the better design, and ADR 1 should say so.

## What I’d ask in a design review

- Can we tell a customer why they saw this suggestion?
- Which assumption would hurt most if it were wrong?
- What does each app do with a repeat, a late message and a broken one?
- Can we replay last month’s payments without contacting a single customer?
- Who looks at the messages that failed, and how soon?
- Which payments may never be used, and where is that enforced?
- How will we know that a suggestion helped somebody?

*The examples are invented and the diagrams are my own. Views are my own.*
