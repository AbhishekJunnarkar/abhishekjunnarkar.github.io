---
title: "AI Agent Tool Loop in Python: What Really Happens When a Model “Uses” a Tool?"
subtitle: "The whole agent in forty lines, with a pretend model, a real loop and a firm limit."
date: 2026-12-24
minutes: 6
series: python-one-question-at-a-time
tags: ["Python", "Agentic AI"]
description: "Build the loop behind every AI agent by hand, with tool calls, error handling and a turn limit, using a stand-in model so that it runs free."
full_text: true
hook: >-
  You ask an assistant where your parcel is. It thinks, looks it up, and tells you. It feels as if the model reached out and opened a database. It didn't. It can't. A model can only write text. So who opened the database?
questions:
  - "What does the model actually send back?"
  - "What happens when a tool fails?"
  - "What stops an agent that never stops asking?"
burning: "Who is really in control, the model or your code?"
plot: >-
  We'll build the loop that sits inside every agent framework. The model here is a stand-in that follows a script, so that you can see each message and run it without an account.
climax: >-
  **Your code is.** The model only ever asks. Your loop decides whether the tool exists, whether this person may use it, what comes back, and when to stop. Every safety control an agent has lives in those few lines, and none of it lives in the prompt.
---

## A conversation with an unusual reply

You send the model two things: the messages so far, and a list of tools with a name, a purpose and the inputs each one expects. The model sends back one of two things. Either it's an answer in words, or it's a request that says "please run this tool with these inputs".

That request is only data. Your program reads it, runs the function, and adds the result to the conversation. Then it asks the model again. The model now sees the result, and either answers or asks for something else.

<div class="st-eg" markdown="1">

A guest in a hotel room fills in a breakfast card and hangs it on the door. The card doesn't cook anything. Somebody in the kitchen reads it, and may well say "we have no mangoes today". The card is what the model writes. The kitchen is your program.

</div>

That's the entire trick. Ask, run, add, ask again.

## The tools

A tool is an ordinary function in a dictionary. The dictionary doubles as the guest list: a name that isn't in it can't be run.

```python
PARCELS = {"PX-104": {"city": "Pune", "status": "out for delivery"}}

def find_parcel(code):
    if code not in PARCELS:
        raise LookupError(f"No parcel with code {code}")
    return PARCELS[code]

TOOLS = {"find_parcel": find_parcel}
```

<div class="st-eg" markdown="1">

Look up a name that's on the list, and you get the function. Look up one that isn't, and you get nothing, so there's nothing to run.

```python
print("find_parcel" in TOOLS, "delete_everything" in TOOLS)
```

```text
True False
```

</div>

## The loop

```python
import json

def run_tool(request):
    tool = TOOLS.get(request["name"])
    if tool is None:
        return {"error": f"There is no tool called {request['name']}"}
    try:
        return {"result": tool(**request["inputs"])}
    except (LookupError, TypeError, ValueError) as e:
        return {"error": str(e)}

def run_agent(model, question, max_turns=4):
    messages = [{"role": "user", "content": question}]
    for turn in range(1, max_turns + 1):
        reply = model(messages)
        messages.append({"role": "assistant", "content": reply})
        if reply["type"] == "answer":
            return reply["text"], messages
        outcome = run_tool(reply)
        print(f"turn {turn}: {reply['name']}({reply['inputs']}) -> {json.dumps(outcome)}")
        messages.append({"role": "tool", "content": outcome})
    return "I couldn't finish this. Passing it to a person.", messages
```

A tool's failure doesn't crash the loop. It becomes a message. The model reads "no parcel with that code", and can ask the customer to check the number. That's a much better conversation than a stack trace.

<div class="st-eg" markdown="1">

Compare two replies from a shop assistant. "Error." Or: "We don't have size nine, only eight and ten." After the first, you leave. After the second, you try on the ten. A model is in the same position. It can only recover from what it's told.

</div>

Keep those messages short and plain, because the model will read them, and it may repeat them. Never send back passwords, internal addresses or a full error trace.

## A model that follows a script

The stand-in looks at the last message, and decides what to do. A real model would sit in exactly the same place.

```python
def helpful(messages):
    last = messages[-1]
    if last["role"] == "user":
        return {"type": "tool", "name": "find_parcel", "inputs": {"code": "PX-140"}}
    if "error" in last["content"]:
        return {"type": "tool", "name": "find_parcel", "inputs": {"code": "PX-104"}}
    parcel = last["content"]["result"]
    return {"type": "answer", "text": f"Your parcel is {parcel['status']} in {parcel['city']}."}

answer, history = run_agent(helpful, "Where is PX-104?")
print(answer)
print([m["role"] for m in history])
```

```text
turn 1: find_parcel({'code': 'PX-140'}) -> {"error": "No parcel with code PX-140"}
turn 2: find_parcel({'code': 'PX-104'}) -> {"result": {"city": "Pune", "status": "out for delivery"}}
Your parcel is out for delivery in Pune.
['user', 'assistant', 'tool', 'assistant', 'tool', 'assistant']
```

The stand-in mixed up two digits, saw the error, and corrected itself. Real models do this too, and it's why the error has to say what was wrong.

## A model that never stops

Now a stubborn one. It asks for a tool that doesn't exist, over and over again.

```python
def stubborn(messages):
    return {"type": "tool", "name": "cancel_everything", "inputs": {}}

print(run_agent(stubborn, "Hello", max_turns=2)[0])
```

```text
turn 1: cancel_everything({}) -> {"error": "There is no tool called cancel_everything"}
turn 2: cancel_everything({}) -> {"error": "There is no tool called cancel_everything"}
I couldn't finish this. Passing it to a person.
```

The `for` loop is the brake. A loop that said "while the model wants more" would have no brake at all, and each turn costs money. In a real system, I'd limit the time and the spending as well as the turns.

<div class="st-eg" markdown="1">

You give a friend four guesses in a game, not "guess until you're right". After the fourth, the round ends, and somebody reads out the answer. The number may be four or ten. What matters is that there is one.

</div>

## What a framework adds

Frameworks and official libraries run this same loop, and add useful things around it: streaming words as they arrive, running several tools at once, saving the conversation, and keeping a trace of each step. They're worth using. But when an agent misbehaves, you'll be debugging this loop, so it helps to have written it once.

When you connect a real model, the names of the fields will differ. Each request also carries an id, and your result must quote it, so that the model knows which answer belongs to which question.

If you'd like the design view, see [what stops an agent from doing damage](/stories/ai-agent-guardrails-what-stops-an-agent/).

## Explain it in your own words

<details class="fm-q"><summary>What does a tool call look like when it leaves the model?</summary><div><p>It’s structured text: the name of a tool and its inputs. Nothing has run yet. Your program decides what to do with it.</p></div></details>
<details class="fm-q"><summary>Why turn a tool’s error into a message?</summary><div><p>So the model can react. It might correct the input, try another way, or tell the user. Crashing would end the conversation.</p></div></details>
<details class="fm-q"><summary>Why use a <code>for</code> loop with a limit?</summary><div><p>A model can ask for tools for ever. The limit guarantees an end, and the final message hands the problem to a person.</p></div></details>
