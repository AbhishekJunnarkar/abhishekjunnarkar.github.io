---
title: "Vector Search in Python: How Does a Machine Find a Similar Sentence?"
subtitle: "Chunks, vectors and cosine similarity, built by hand with no library."
date: 2026-12-24
minutes: 7
series: python-one-question-at-a-time
tags: ["Python", "RAG"]
description: "Split a document into overlapping chunks, turn text into vectors, and rank them by cosine similarity in plain Python, to see what a vector database really does."
full_text: true
hook: >-
  A customer types "my parcel is broken, what now?" The answer is on page nine of a policy document that never says "what now". Somehow the assistant finds page nine. What did it compare, if not the words you'd have searched for?
questions:
  - "Why cut a document into pieces at all?"
  - "How can two pieces of text have an angle between them?"
  - "What does a vector database add?"
burning: "Our hand-built search will fail on one easy question. Why, and what fixes it?"
plot: >-
  We'll build the search half of a question-answering assistant in plain Python. No library will do the searching for us, so there's nowhere for the idea to hide.
climax: >-
  **It fails because it compares words, and people ask in meanings.** "Money back" and "refund" share no word, so their vectors share nothing. A trained embedding model places them close together. The cutting, the cosine and the ranking stay exactly as you built them. Only the way of making numbers changes.
---

## Why cut it up?

You could hand a model the whole document. But it's slower, it costs more, and the one useful paragraph sits among forty others. So we cut the document into chunks, and fetch only the few that matter.

Where to cut is a real decision. If the chunks are too large, each one is about several things. If they're too small, the answer gets separated from its subject. And a cut can fall in the middle of a thought, so neighbouring chunks usually share a few words. That shared part is called the overlap.

<div class="st-eg" markdown="1">

Cut this sentence in the wrong place: "Refunds take five days, except in December." One chunk now says that refunds take five days. The other says "except in December", about nothing in particular. With a few shared words, one of them keeps the whole thought.

</div>

```python
def chunk(text, size, overlap):
    if not 0 <= overlap < size:
        raise ValueError("Overlap must be smaller than the chunk")
    words = text.split()
    step = size - overlap
    return [" ".join(words[i:i + size]) for i in range(0, max(1, len(words) - overlap), step)]

for piece in chunk("one two three four five six seven", size=4, overlap=1):
    print(piece)
```

```text
one two three four
four five six seven
```

The check on the first line matters. If the overlap were as large as the chunk, the step would be zero, and we'd never move forward.

## Turning text into numbers

To compare texts, we turn each into a list of numbers, called a vector. The simplest way counts words. Each different word gets a place, and the number in that place says how often the word appears.

<div class="st-eg" markdown="1">

Give the first place to "parcel" and the second to "refund". The text "parcel, parcel, refund" becomes two and one. The text "refund" becomes zero and one. That's all a vector is here: a row of counts, always in the same order.

</div>

Most places would be zero, so we store only the words that occur. A `Counter` does that for us.

```python
import math
import re
from collections import Counter

COMMON = {"a", "an", "the", "is", "are", "was", "my", "i", "we", "to", "of", "in", "it",
          "and", "or", "if", "for", "you", "your", "what", "how", "do", "can", "at", "by"}

def vector(text):
    return Counter(w for w in re.findall(r"[a-z]+", text.lower()) if w not in COMMON)

print(dict(vector("The parcel is broken and the box is broken")))
```

```text
{'parcel': 1, 'broken': 2, 'box': 1}
```

## The angle between two texts

Think of each vector as an arrow. Two texts about the same thing point in similar directions. The cosine of the angle between the arrows measures that. With counts, it's one when they point the same way, and zero when they share nothing.

Why the angle, and not the distance between the tips? Because a long text makes a long arrow. A paragraph and a page on the same subject would be far apart, though they agree. The angle ignores length.

The sum has three steps. Multiply the matching numbers and add them up. Work out the length of each arrow. Divide the first by the two lengths.

<div class="st-eg" markdown="1">

Take two short arrows: three and four, and four and three. Multiply the matching numbers: twelve and twelve, which makes twenty-four. Each arrow is five long, so five times five is twenty-five. Twenty-four over twenty-five is nought point nine six. They point almost the same way.

```python
print((3 * 4 + 4 * 3) / (math.hypot(3, 4) * math.hypot(4, 3)))
```

```text
0.96
```

</div>

```python
def cosine(a, b):
    shared = sum(n * b[word] for word, n in a.items() if word in b)
    lengths = math.sqrt(sum(n * n for n in a.values())) * math.sqrt(sum(n * n for n in b.values()))
    return shared / lengths if lengths else 0.0

short = vector("broken parcel")
print(round(cosine(short, vector("broken parcel " * 50)), 2))
print(round(cosine(short, vector("office opening hours")), 2))
```

```text
1.0
0.0
```

The last line of the function guards against an empty text, which would otherwise divide by zero.

## The search itself

Now it's short. Turn the question into a vector. Compare it with each chunk. Keep the best few.

```python
import heapq

policy = [
    "Report a broken or damaged parcel within three days and send a photo.",
    "A refund reaches your account five working days after approval.",
    "Our offices are open from nine to six on working days.",
    "A driver may leave a parcel with a neighbour if you agree.",
]
index = [(text, vector(text)) for text in policy]

def search(question, k=2):
    q = vector(question)
    scored = ((cosine(q, v), text) for text, v in index)
    return [(round(s, 2), text) for s, text in heapq.nlargest(k, scored) if s > 0]

for hit in search("My parcel is broken, what now?"):
    print(hit)
print("money back?", search("How do I get my money back?"))
```

```text
(0.38, 'Report a broken or damaged parcel within three days and send a photo.')
(0.22, 'A driver may leave a parcel with a neighbour if you agree.')
money back? []
```

The first question works. The second finds nothing, though the second policy is exactly what the customer needs. Hold on to that.

Returning nothing is better than returning rubbish, by the way. An assistant that gets no chunks can say "I don't know". One that always gets the least bad chunk will try to use it.

## What a vector database adds

We compared the question with every chunk. For four chunks, or forty thousand, that's fine. For a hundred million, it isn't.

A vector database builds an index that finds nearly the closest chunks while looking at only a small part of them. You trade a little accuracy for a lot of speed. It also stores the text and its source, and filters by things such as language, date, or who's allowed to see it. That last one matters. Check permissions in the search itself, not after the model has read the text.

I've written more about [choosing where to cut](/stories/chunking-strategies-rag-agentic/).

## Explain it in your own words

<details class="fm-q"><summary>Why do chunks overlap?</summary><div><p>So that a thought cut at a boundary appears whole in at least one chunk. Too much overlap stores the same words many times over.</p></div></details>
<details class="fm-q"><summary>Why cosine and not plain distance?</summary><div><p>Cosine compares direction and ignores length, so a short question can match a long paragraph on the same subject.</p></div></details>
<details class="fm-q"><summary>Does a vector database find the exact closest match?</summary><div><p>Usually not. It finds very close ones very quickly. For small collections, comparing with everything is simple and exact.</p></div></details>
