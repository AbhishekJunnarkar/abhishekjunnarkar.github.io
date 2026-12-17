---
title: "Prompt Formatting and Response Parsing: The Part of “AI” Everyone Gets Wrong"
date: 2025-12-11
minutes: 4
series: trustworthy-ai
tags: ["Prompting", "Reliability"]
description: "Prompt engineering is not clever phrasing. Reliable LLM systems come from structuring the input and enforcing structure on the output."
canonical_url: https://medium.com/@abhishekjunnarkar/prompt-formatting-and-response-parsing-the-part-of-ai-everyone-gets-wrong-92d70675b53b
medium_url: https://medium.com/@abhishekjunnarkar/prompt-formatting-and-response-parsing-the-part-of-ai-everyone-gets-wrong-92d70675b53b
full_text: false
image: https://miro.medium.com/v2/resize:fit:700/1*3fiuwbTP98wb_d6xujSHHg.png
---

Most people think prompt engineering is about clever phrasing. It’s not. The real stability of an LLM system comes from two things:

> **how you structure your input and how you enforce structure on the output.**

If you don’t parse the responses properly, however fancy the prompt is, it's useless. We will see some really interesting examples down below.

![](https://miro.medium.com/v2/resize:fit:700/1*3fiuwbTP98wb_d6xujSHHg.png)

Image created by the author: Abhishek Junnarkar

Let's break this cleanly and practically, we will discuss these 4 aspects:

1. Prompt engineering
2. Response parsing
3. Structured Output
4. Prompt Engineering with Response Parsing

## 1\. Prompt Engineering (what you ask and how)

Prompt engineering is about constraining the model’s behaviour so it produces something usable, not “creative.”

> There is no perfect prompt. There are only prompts that reduce ambiguity.

## What actually matters

- **Role clarity**: Tell the model who it is.
- **Task clarity**: One task, not five mashed together.
- **Output constraints**: Format, length, structure.
- **Context boundaries**: What it can and cannot use.

### Let's take our first example:

**Weak prompt:**“Summarise this article.”

This fails because:

- No length constraint \| No audience \| No format \| No purpose

**Strong prompt :**“ _You are a technical writer. S_ **_ummarize the article_** _below for a senior engineer in_ **_5 bullet points_** _. Each bullet must be_ **_under 15 words_** _._ **_Do not_** _add opinions._”

> Now the model has constraints or guardrails.

## 2\. Response parsing (what you do with the output)

“ **Formatting** tells the model what game it’s playing. **Parsing** determines whether you can trust the result.”

**If either one slips, everything downstream becomes unreliable.**
