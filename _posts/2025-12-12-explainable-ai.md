---
title: "What Is Explainable AI, and Why Does It Matter?"
subtitle: "What if the model’s answer is correct, but its reasoning isn’t?"
date: 2025-12-12
minutes: 4
series: trustworthy-ai
tags: ["Explainability", "Financial services"]
description: "What if the model’s answer is correct but its reasoning is not? Why regulated businesses such as banks must understand how their AI decides."
canonical_url: https://medium.com/@abhishekjunnarkar/explainable-ai-all-i-learned-and-you-need-to-know-is-here-8f21224f29c7
medium_url: https://medium.com/@abhishekjunnarkar/explainable-ai-all-i-learned-and-you-need-to-know-is-here-8f21224f29c7
full_text: false
image: https://miro.medium.com/v2/resize:fit:700/1*ZYQ8qqB0BWkS5tjFHz-MYg.png
---

A clear guide to how “Explainable AI” works, why models make flawed decisions, and why banks must understand their AI systems.

> Is the model you are using merely making predictions based on training data, or is it actually “reasoning”?

What if the output looks correct, but the internal logic the model used to get there **might be completely unreliable**, **accidental**, or **even nonsense**?

![](https://miro.medium.com/v2/resize:fit:700/1*ZYQ8qqB0BWkS5tjFHz-MYg.png)

Photo by [Edi Libedinsky](https://unsplash.com/@supernov?utm_source=medium&utm_medium=referral) on [Unsplash](https://unsplash.com/?utm_source=medium&utm_medium=referral)

## Reasoning vs. Prediction?

Because many models—especially large language models—don’t truly “reason.” They **predict patterns** based on training data.

So they might land on the right answer by:

- luck, or
- statistical coincidence, or
- shortcuts in the data, or
- or correlations that don’t make sense in the real world.

## Example 1: Loan approval model

### Scenario

A loan-approval AI might correctly approve a customer…

…but not because it analysed income stability, credit history, or repayment patterns.

Instead, it may have latched onto a **completely irrelevant pattern**, like-

- the **type of device** the customer applied from,
- the **time of day** they usually log in,
- or a **postal code** that accidentally correlates with **historically approved applicants**.

### What does this mean, and what are “warning signs”?

You can’t rely on the model to:

- explain itself correctly,
- follow logical steps,
- base decisions on the right features,
- Stay consistent when inputs change slightly.

### So what should you trust?

- **The model’s final answer** → sometimes
- **The reasoning behind that answer** → never blindly
