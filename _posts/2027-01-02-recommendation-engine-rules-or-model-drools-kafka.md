---
title: "Recommendation Engine with Kafka: What Can Driving Lessons Tell a Bank?"
subtitle: "Ten everyday spending patterns, the suggestion behind each one, and a design where a change in the database starts the right serverless app."
date: 2027-01-02
series: system-design
tags: ["System design", "Architecture", "Kafka", "Serverless", "Drools"]
description: "A recommendation engine design for a bank: rules read spending patterns, a database change goes through Kafka, and serverless apps suggest the right product. With ten use cases."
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
  We’ll start with ten patterns like Ravi’s. Then we’ll follow his suggestion from the payment to the app that acts on it, and see what has to be checked before he hears anything.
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

At Cognizant I worked on a recommendation engine for a banking client. Business rules in Drools made the decisions, and the results went to downstream systems through Apache Kafka. It went into production and was enhanced over two years.

What follows isn’t that system. The ten patterns, the rules and the serverless design are invented for this article, to show how I’d approach the problem.

## From a payment to a suggestion

<figure class="sd-fig"><svg class="sd-svg" viewBox="0 0 720 200" role="img" aria-label="Payments go to the rules, which save suggestions in a database. A change reader sends each new suggestion to a Kafka topic. Four serverless apps, for car, home, travel and savings, read the topic." xmlns="http://www.w3.org/2000/svg"><defs><marker id="re-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="sd-ah"/></marker></defs>
<g class="sd-n sd-client"><rect x="8" y="8" width="128" height="58" rx="12"/><text x="72" y="33" class="sd-t">Payments</text><text x="72" y="50" class="sd-s">card and account</text></g>
<g class="sd-n sd-guard"><rect x="152" y="8" width="128" height="58" rx="12"/><text x="216" y="33" class="sd-t">Rules</text><text x="216" y="50" class="sd-s">look for a pattern</text></g>
<g class="sd-n sd-store"><rect x="296" y="8" width="128" height="58" rx="12"/><text x="360" y="33" class="sd-t">Database</text><text x="360" y="50" class="sd-s">saves suggestions</text></g>
<g class="sd-n sd-edge"><rect x="440" y="8" width="128" height="58" rx="12"/><text x="504" y="33" class="sd-t">Change reader</text><text x="504" y="50" class="sd-s">reads the log</text></g>
<g class="sd-n sd-store"><rect x="584" y="8" width="128" height="58" rx="12"/><text x="648" y="33" class="sd-t">Kafka topic</text><text x="648" y="50" class="sd-s">one per suggestion</text></g>
<path class="sd-e" d="M136,37 H150" marker-end="url(#re-a)"/>
<path class="sd-e" d="M280,37 H294" marker-end="url(#re-a)"/>
<path class="sd-e" d="M424,37 H438" marker-end="url(#re-a)"/>
<path class="sd-e" d="M568,37 H582" marker-end="url(#re-a)"/>
<path class="sd-e" d="M639,66 V98 H81"/>
<path class="sd-e" d="M81,98 V128" marker-end="url(#re-a)"/>
<path class="sd-e" d="M267,98 V128" marker-end="url(#re-a)"/>
<path class="sd-e" d="M453,98 V128" marker-end="url(#re-a)"/>
<path class="sd-e" d="M639,98 V128" marker-end="url(#re-a)"/>
<g class="sd-n sd-ext"><rect x="8" y="130" width="146" height="58" rx="12"/><text x="81" y="155" class="sd-t">Car</text><text x="81" y="172" class="sd-s">serverless app</text></g>
<g class="sd-n sd-ext"><rect x="194" y="130" width="146" height="58" rx="12"/><text x="267" y="155" class="sd-t">Home</text><text x="267" y="172" class="sd-s">serverless app</text></g>
<g class="sd-n sd-ext"><rect x="380" y="130" width="146" height="58" rx="12"/><text x="453" y="155" class="sd-t">Travel</text><text x="453" y="172" class="sd-s">serverless app</text></g>
<g class="sd-n sd-ext"><rect x="566" y="130" width="146" height="58" rx="12"/><text x="639" y="155" class="sd-t">Savings</text><text x="639" y="172" class="sd-s">serverless app</text></g>
</svg><figcaption>One path from a payment to the app that acts on it. An invented design, not a client’s system.</figcaption></figure>

Ravi’s payments arrive as they always did. The rules look for a pattern: at least six lessons, a test fee, and no lesson for three weeks. When all three are true, the engine saves a suggestion in its database.

That record holds more than “car insurance, Ravi”. It has its own ID, the rule that produced it, the version of that rule, the payments that matched and a date when it expires. If Ravi calls to ask why he was contacted, the person who answers can tell him.

The rules run in two stages. Eligibility rules go first and remove what the customer can’t have or has refused. Suggestion rules choose from what’s left. I prefer that to one long list of rules with priorities, where somebody has to remember why one is 50 and another is 60.

<details class="fm-q"><summary>Why rules and not a model?</summary><div><p>All ten patterns can be written in a sentence, so a product owner can read them and correct them. The bank can also explain each result. A model could later rank the suggestions when a customer matches several, but I’d still let the rules decide what is allowed.</p></div></details>

## How a database change starts an app

The engine has saved the suggestion. Now an app has to hear about it.

The obvious way is for the engine to save the record and then send a message to Kafka. If it stops between the two steps, the database says Ravi has a suggestion and no app ever finds out.

An outbox closes that gap. The engine writes the suggestion and a second row, the outgoing message, in one database transaction. Either both are saved or neither is. A change reader such as [Debezium](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html) follows the database’s log, sees the new row and publishes it to Kafka.

The apps are serverless functions, one for each product area. On AWS, [Lambda reads the Kafka topic itself](https://docs.aws.amazon.com/lambda/latest/dg/with-kafka.html) and calls the function with a batch of messages. The car team’s function picks up Ravi’s suggestion. The home, travel and savings functions read the same topic in their own [consumer groups](https://kafka.apache.org/44/design/design/) and skip it, because it isn’t for them.

The engine doesn’t know any of these apps exist. When the bank adds pet insurance, that team adds a rule and a function, and nobody else’s app changes.

<details class="fm-q"><summary>Couldn’t a database trigger call the function directly?</summary><div><p>Some databases can do that, and for one small app it may be enough. But the call then becomes part of saving the record, so a slow function can slow the database. There is also no stored copy for a second app to read later, or for the first one to read again after a fault.</p></div></details>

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

Here is the core of it in Python. The event has the same shape as the one Lambda sends, cut down to the parts we need. I’ve left out the step that skips other teams’ suggestions.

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

The sets in this example stand in for database tables. A real function can’t keep its list of handled IDs in memory, because the next batch may run in a different copy of it.

## What goes wrong, and what the design does about it

- **The same suggestion arrives twice.** Lambda’s own documentation says each event is processed [at least once and can be repeated](https://docs.aws.amazon.com/lambda/latest/dg/with-kafka.html). The ID check covers it. I’ve written more about this in [the idempotent consumer story](/stories/idempotent-consumer-in-python/).
- **One bad message blocks the rest.** By default, Lambda [retries a failed batch without a limit](https://docs.aws.amazon.com/lambda/latest/dg/kafka-retry-configurations.html), and the messages behind it in that partition wait. Set a limit, and send what still fails to a separate place where somebody will look at it.
- **Suggestions arrive in the wrong order.** Kafka keeps order within a partition. Using the customer as the key keeps Ravi’s messages together, but a retry can still let a newer one go first. Checking that a suggestion is current makes that harmless.
- **The function sends the message and then stops.** The ID was never recorded, so the retry sends it again. Pass the same ID to the service that sends the message, so it can refuse the repeat too.
- **A rule change reaches too many people.** Run the old and new rules over the same recorded payments and list every customer whose result changed. Let the product owner read that list before release.

Four apps reading one topic also means four teams relying on one message format. A contract test, with a tool such as [Spring Cloud Contract](https://docs.spring.io/spring-cloud-contract/reference/getting-started/introducing-spring-cloud-contract.html), fails the engine’s build if a change would break one of them.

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

Even with ten, most of these patterns unfold over weeks. Ravi doesn’t need an answer within a second. What Kafka gives this design is separation between teams, a record that can be read again, and room to add the eleventh idea. If a bank doesn’t need those, the nightly job is the better design.

## What I’d ask in a design review

- Can we tell a customer why they saw this suggestion?
- What does each app do with a repeat, a late message and a broken one?
- Who looks at the messages that failed, and how soon?
- Which payments may never be used, and where is that enforced?
- How will we know that a suggestion helped somebody?

*The examples are invented and the diagrams are my own. Views are my own.*
