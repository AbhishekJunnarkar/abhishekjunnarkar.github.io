---
title: "LLM Risks: What Is the Dark Side Nobody Shows in the Demo?"
medium_title: "The Dark Side of LLMs"
subtitle: "Limitations and risks of LLMs: what every practitioner should know."
date: 2025-11-23
minutes: 4
series: trustworthy-ai
tags: ["LLMs", "Risk"]
description: "The limitations and risks of large language models that every practitioner should understand before building on them."
canonical_url: https://medium.com/@abhishekjunnarkar/limitations-and-risks-of-llms-what-you-as-a-practitioner-should-know-d066a52bcf1a
medium_url: https://medium.com/@abhishekjunnarkar/limitations-and-risks-of-llms-what-you-as-a-practitioner-should-know-d066a52bcf1a
full_text: true
image: https://miro.medium.com/v2/resize:fit:700/1*BGoeAnqa9D2j-lxhKXCRqg.png
hook: >-
  Every LLM demo shows the magic: the essay written in seconds, the code that runs first time. What the demo never shows is the answer that was confidently invented, the bias nobody noticed, or the bill that arrived at month end. What else is hiding behind the curtain?
questions:
  - "How does bias get into a model, and how do you reduce it?"
  - "Why can't you just give the model a bigger context window?"
  - "What do training and inference really cost an enterprise?"
burning: "Why do LLMs hallucinate, and what is the most practical way to reduce it?"
plot: >-
  Models like GPT, Claude, Llama, Gemini and Mistral are the biggest leap in AI capability we've seen, and knowing their limits matters as much as knowing their strengths. The risks fall into five groups: bias and fairness, hallucinations, context window limits, cost and compute, and safety and misuse. Each has a cause, a business consequence and a mitigation.
climax: >-
  Hallucinations happen because the model predicts plausible text, not verified facts. **The most practical fix is grounding: retrieval-augmented generation that hands the model real documents to answer from**, which cuts invented details and stretches what it can work with.
---

<hr><figure><img src="https://cdn-images-1.medium.com/max/800/1*BGoeAnqa9D2j-lxhKXCRqg.png" alt="" loading="lazy"><figcaption>Reference: Certificate Diploma in Agentic AI — IIT Madras</figcaption></figure>
<p>Large Language Models (LLMs) like GPT, Claude, Llama, Gemini, and Mistral represent the most powerful leaps in AI capability we’ve ever seen. But alongside their transformative potential, they also carry <strong>serious limitations and risks</strong> that technologists, leaders, and builders must understand deeply.</p>
<p>Whether you’re designing enterprise AI systems, building consumer products, or preparing for interviews, knowing the <strong>boundaries</strong> of LLMs is as important as knowing their strengths.</p>
<p>This article breaks down the five major categories where LLMs face challenges today.</p>
<p>Its important to look at this article from the eye of answering the following questions.</p>
<ul><li><strong>What are the primary ethical risks associated with deploying Large Language Models (LLMs)?</strong></li><li><strong>How do biases enter LLMs, and what strategies can reduce fairness issues?</strong></li><li><strong>Explain hallucinations in LLMs. Why do they occur, and how can they be mitigated?</strong></li><li><strong>What is a context window in an LLM, and how does it limit long-form reasoning?</strong></li><li><strong>How do cost and computational requirements affect the scalability of LLM-based systems?</strong></li><li><strong>What safety concerns arise from making LLMs publicly accessible?</strong></li><li><strong>How can LLMs be misused for malicious purposes, and what guardrails can prevent this?</strong></li><li><strong>What trade-offs exist between model size, accuracy, speed, and cost?</strong></li><li><strong>Explain the difference between alignment issues and hallucination issues.</strong></li><li><strong>How do retrieval-augmented techniques help address inherent limitations in LLMs?</strong></li></ul>
<blockquote>Lets begin…</blockquote>
<h2>1. Bias and Fairness</h2>
<p>LLMs learn from massive datasets scraped from the internet, digitised books, forums, and social media.<br> That means:</p>
<ul><li><strong>Human biases → become model biases</strong></li><li><strong>Societal stereotypes → become model outputs</strong></li><li><strong>Unequal representation → becomes unequal performance</strong></li></ul>
<h3>Common Issues:</h3>
<ul><li>Gender stereotypes (“nurses are women”, “CEOs are men”)</li><li>Racial or cultural biases in classification</li><li>Toxic or harmful associations</li><li>Underperformance on minority dialects or languages</li><li>Content that reflects harmful societal norms</li></ul>
<h3>Why it matters:</h3>
<p>Biased models can lead to discrimination in:</p>
<ul><li>hiring systems</li><li>credit scoring</li><li>customer support</li><li>legal and medical tools</li></ul>
<h3>Mitigation:</h3>
<ul><li>Curated datasets</li><li>Reinforcement Learning from Human Feedback (RLHF)</li><li>Bias audits</li><li>Model cards and transparency documentation</li><li>Post-processing filters</li></ul>
<p>But bias can <strong>never</strong> be fully eliminated — only reduced.</p>
<hr><h2>2. Hallucinations</h2>
<blockquote>LLMs sometimes produce <strong>confident, fluent, but completely false answers</strong>.<br>This is called a <strong>hallucination</strong>.</blockquote>
<p>Examples:</p>
<ul><li>Inventing facts</li><li>Citing nonexistent papers</li><li>Giving incorrect calculations</li><li>Making up APIs or code functions</li><li>Fabricating statistics or legal statements</li></ul>
<h3>Why it happens:</h3>
<blockquote>LLMs don’t “know” truth.<br> They predict <strong>the next likely token</strong>, not <strong>the correct one</strong>.</blockquote>
<h3>Why it’s risky:</h3>
<ul><li>Legal misuse</li><li>Wrong medical recommendations</li><li>Incorrect financial decisions</li><li>Misleading enterprise insights</li></ul>
<h3>Mitigation:</h3>
<ul><li>RAG (Retrieval-Augmented Generation)</li><li>Verifiable tool usage</li><li>Chain-of-thought constraints</li><li>External fact-checking systems</li><li>Guardrails</li></ul>
<p>Even with mitigation, hallucinations remain an <strong>inherent limitation</strong>.</p>
<hr><h2>3. Context Window Limits</h2>
<blockquote>LLMs can only process a limited number of tokens at once.<br> This is called the <strong>context window</strong>.</blockquote>
<p>Examples:</p>
<ul><li>GPT-3: 2K tokens</li><li>GPT-4-Turbo: 128K</li><li>Claude 3 Opus: 200K → soon millions</li><li>Gemini 1.5: 1M tokens</li></ul>
<h3>Why it’s a limitation:</h3>
<ul><li>Models “forget” earlier parts of a long conversation</li><li>Cannot handle entire books, long PDFs, or large codebases reliably</li><li>Long analyses may drift off-topic</li></ul>
<p>LLMs compress old tokens internally, losing detail.</p>
<h3>Mitigation:</h3>
<ul><li>Long-context models</li><li>Context caching</li><li>RAG-based chunking</li><li>Sliding window prompts</li></ul>
<p>Still, it’s not unlimited memory — it’s temporary attention.</p>
<h2>3. Cost and Compute</h2>
<p>LLMs require massive compute to:</p>
<p>- train</p>
<p>- fine-tune</p>
<p>- run inference</p>
<h3>Training costs:</h3>
<ul><li>GPT-3: estimated $5M–$20M</li><li>GPT-4: estimated $50M–$100M</li><li>Llama/Mistral scale: millions</li><li>Clusters with thousands of GPUs</li></ul>
<h3>Inference costs:</h3>
<ul><li>Every API call runs on high-end GPUs</li><li>Serving millions of users costs millions of dollars monthly</li><li>Latency and throughput become bottlenecks</li></ul>
<h3>Enterprise concerns:</h3>
<ul><li>Budget constraints</li><li>Carbon footprint</li><li>Infrastructure scaling</li><li>Latency SLAs</li></ul>
<h3>Mitigation:</h3>
<ul><li>Smaller models (SMLs)</li><li>Quantization (4-bit, 8-bit)</li><li>Server-side batching</li><li>Model distillation</li><li>Efficient fine-tuning (LoRA, QLoRA)</li></ul>
<p>Still, LLMs remain expensive for large-scale deployments.</p>
<hr><h2>5. Safety and Misuse</h2>
<blockquote>LLMs can be used for harmful purposes if not controlled.</blockquote>
<h3>Risks include:</h3>
<ul><li>Generating phishing emails</li><li>Creating malware or exploits</li><li>Automated misinformation</li><li>Jailbreaking for unsafe outputs</li><li>Creating harmful biological or chemical instructions</li><li>Radicalization</li><li>Privacy leaks (memorization of sensitive data)</li></ul>
<h3>Enterprise concerns:</h3>
<ul><li>Compliance</li><li>Data governance</li><li>Access controls</li><li>Guardrail models</li><li>Prompt-level safety</li></ul>
<p>Safe LLM use requires:</p>
<ul><li>Multi-layer filters</li><li>Continuous monitoring</li><li>Red-teaming</li><li>Clear acceptable-use policies</li></ul>
<p>Safety is <em>not</em> optional — it’s foundational.</p>
<h2>Conclusion and Key Summary Flashcards</h2>
<h3>1. Ethical Risks</h3>
<p><strong>Keywords:</strong> bias • unfairness • misinformation • privacy leaks • harmful outputs</p>
<hr><h3>2. Bias Entry + Mitigation</h3>
<p><strong>Keywords:</strong> biased data • stereotypes • skewed corpora<br> <strong>Mitigate:</strong> RLHF • curated data • audits • filters</p>
<hr><h3>3. Hallucinations</h3>
<p><strong>Keywords:</strong> false facts • confident errors<br> <strong>Cause:</strong> next-token prediction • lack of grounding<br> <strong>Fix:</strong> RAG • tool use • validation • guardrails</p>
<hr><h3>4. Context Window Limits</h3>
<p><strong>Keywords:</strong> finite tokens • memory loss<br> <strong>Issue:</strong> long text forgotten • reasoning drift</p>
<hr><h3>5. Cost &amp; Compute</h3>
<p><strong>Keywords:</strong> GPU-heavy • expensive inference<br> <strong>Issue:</strong> latency • scaling bottlenecks • high energy use</p>
<hr><h3>6. Safety Risks</h3>
<p><strong>Keywords:</strong> jailbreaks • toxic content • data leakage<br> <strong>Concern:</strong> unfiltered generation • harmful advice</p>
<hr><h3>7. Misuse &amp; Guardrails</h3>
<p><strong>Keywords:</strong> phishing • malware • propaganda<br> <strong>Guardrails:</strong> filters • monitoring • access control • safety models</p>
<hr><h3>8. Model Trade-offs</h3>
<p><strong>Keywords:</strong> size↑ accuracy↑ cost↑ speed↓<br> <strong>Small models:</strong> fast • cheap • less capable</p>
<hr><h3>9. Alignment vs Hallucination</h3>
<p><strong>Alignment:</strong> values • behaviour • safety<br> <strong>Hallucination:</strong> factual errors • invented details</p>
<hr><h3>10. How RAG Helps</h3>
<p><strong>Keywords:</strong> real documents • grounding • fact-based generation<br> <strong>Benefit:</strong> reduces hallucinations • extends context</p>
<hr><p><strong>Thanks for Reading! </strong>If you had fun, and you are looking for unboring experience, kindly checkout my other stories too.</p>
<p><strong><em>P.S.</em></strong><em> Have you ever tried hitting the clap button here on Medium more than once to see what happens? </em>❤️</p>
