---
title: "The Dark Side of LLMs"
subtitle: "Limitations and risks of LLMs: what every practitioner should know."
date: 2025-11-23
minutes: 4
series: trustworthy-ai
tags: ["LLMs", "Risk"]
description: "The limitations and risks of large language models that every practitioner should understand before building on them."
canonical_url: https://medium.com/@abhishekjunnarkar/limitations-and-risks-of-llms-what-you-as-a-practitioner-should-know-d066a52bcf1a
medium_url: https://medium.com/@abhishekjunnarkar/limitations-and-risks-of-llms-what-you-as-a-practitioner-should-know-d066a52bcf1a
full_text: false
image: https://miro.medium.com/v2/resize:fit:700/1*BGoeAnqa9D2j-lxhKXCRqg.png
---

![](https://miro.medium.com/v2/resize:fit:700/1*BGoeAnqa9D2j-lxhKXCRqg.png)

Reference: Certificate Diploma in Agentic AI — IIT Madras

Large Language Models (LLMs) like GPT, Claude, Llama, Gemini, and Mistral represent the most powerful leaps in AI capability we’ve ever seen. But alongside their transformative potential, they also carry **serious limitations and risks** that technologists, leaders, and builders must understand deeply.

Whether you’re designing enterprise AI systems, building consumer products, or preparing for interviews, knowing the **boundaries** of LLMs is as important as knowing their strengths.

This article breaks down the five major categories where LLMs face challenges today.

Its important to look at this article from the eye of answering the following questions.

- **What are the primary ethical risks associated with deploying Large Language Models (LLMs)?**
- **How do biases enter LLMs, and what strategies can reduce fairness issues?**
- **Explain hallucinations in LLMs. Why do they occur, and how can they be mitigated?**
- **What is a context window in an LLM, and how does it limit long-form reasoning?**
- **How do cost and computational requirements affect the scalability of LLM-based systems?**
- **What safety concerns arise from making LLMs publicly accessible?**
- **How can LLMs be misused for malicious purposes, and what guardrails can prevent this?**
- **What trade-offs exist between model size, accuracy, speed, and cost?**
- **Explain the difference between alignment issues and hallucination issues.**
- **How do retrieval-augmented techniques help address inherent limitations in LLMs?**

> Lets begin…

## 1\. Bias and Fairness

LLMs learn from massive datasets scraped from the internet, digitized books, forums, and social media.

That means:

- **Human biases → become model biases**
- **Societal stereotypes → become model outputs**
- **Unequal representation → becomes unequal performance**

### Common Issues:
