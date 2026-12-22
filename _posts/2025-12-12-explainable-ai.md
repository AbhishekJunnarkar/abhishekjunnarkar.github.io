---
title: "Explainable AI: Why Can't a Bank Ship a Model It Cannot Explain?"
medium_title: "What Is Explainable AI, and Why Does It Matter?"
subtitle: "What if the model’s answer is correct, but its reasoning isn’t?"
date: 2025-12-12
minutes: 4
series: trustworthy-ai
tags: ["Explainability", "Financial services"]
description: "What if the model’s answer is correct but its reasoning is not? Why regulated businesses such as banks must understand how their AI decides."
canonical_url: https://medium.com/@abhishekjunnarkar/explainable-ai-all-i-learned-and-you-need-to-know-is-here-8f21224f29c7
medium_url: https://medium.com/@abhishekjunnarkar/explainable-ai-all-i-learned-and-you-need-to-know-is-here-8f21224f29c7
full_text: true
image: https://miro.medium.com/v2/resize:fit:700/1*ZYQ8qqB0BWkS5tjFHz-MYg.png
hook: >-
  A loan-approval model approves the right customer. Everyone is happy. Then someone looks inside and finds it didn't weigh income or credit history at all. It latched onto a shortcut in the data. The answer was correct. Was the decision?
questions:
  - "What's the difference between a model that reasons and one that predicts?"
  - "What warning signs show a model is right for the wrong reasons?"
  - "How does explainable AI differ from traditional AI?"
burning: "Why can't a bank simply use a model that gets the right answers?"
plot: >-
  Many models, especially large language models, don't truly reason. They predict patterns, so they can land on the right answer by luck, coincidence or shortcuts. In a loan model or a fraud detector that means correct outputs today and real failures tomorrow, because nobody can see the logic that produced them.
climax: >-
  **Because if a bank can't explain a decision, it legally can't use it.** Explainability isn't a bonus feature; it's a safety requirement. If AI is going to influence real people's lives, it must explain itself clearly and honestly.
---

<hr><p>A clear guide to how “Explainable AI” works, why models make flawed decisions, and why banks must understand their AI systems.</p>
<blockquote>Is the model you are using merely making predictions based on training data, or is it actually “reasoning”?</blockquote>
<p>What if the output looks correct, but the internal logic the model used to get there <strong>might be completely unreliable</strong>, <strong>accidental</strong>, or <strong>even nonsense</strong>?</p>
<figure><img src="https://cdn-images-1.medium.com/max/800/1*ZYQ8qqB0BWkS5tjFHz-MYg.png" alt="" loading="lazy"><figcaption>Photo by <a href="https://unsplash.com/@supernov?utm_source=medium&amp;utm_medium=referral">Edi Libedinsky</a> on <a href="https://unsplash.com?utm_source=medium&amp;utm_medium=referral">Unsplash</a></figcaption></figure>
<h2>Reasoning vs. Prediction?</h2>
<p>Because many models—especially large language models—don’t truly “reason.” They <strong>predict patterns</strong> based on training data.</p>
<p>So they might land on the right answer by:</p>
<ul><li>luck, or</li><li>statistical coincidence, or</li><li>shortcuts in the data, or</li><li>or correlations that don’t make sense in the real world.</li></ul>
<hr><h2>Example 1: Loan approval model</h2>
<h3>Scenario</h3>
<p>A loan-approval AI might correctly approve a customer…<br> …but not because it analysed income stability, credit history, or repayment patterns.</p>
<p>Instead, it may have latched onto a <strong>completely irrelevant pattern</strong>, like-</p>
<ul><li>the <strong>type of device</strong> the customer applied from,</li><li>the <strong>time of day</strong> they usually log in,</li><li>or a <strong>postal code</strong> that accidentally correlates with <strong>historically approved applicants</strong>.</li></ul>
<h3>What does this mean, and what are “warning signs”?</h3>
<p>You can’t rely on the model to:</p>
<ul><li>explain itself correctly,</li><li>follow logical steps,</li><li>base decisions on the right features,</li><li>Stay consistent when inputs change slightly.</li></ul>
<h3>So what should you trust?</h3>
<ul><li><strong>The model’s final answer</strong> → sometimes</li><li><strong>The reasoning behind that answer</strong> → never blindly</li></ul>
<blockquote>This is <em>exactly why explainability exists</em>.<br>To check whether the model is making decisions for the <strong>right reasons</strong>, not just producing the right outputs.</blockquote>
<h3>Why this is dangerous</h3>
<p>The next applicant in the same postal code—with poor financial history—might get wrongly approved.<br>Or a strong applicant with a “non-correlated” device type might be unfairly rejected.</p>
<blockquote>Both decisions would look “mathematically confident”… and both would be <strong>wrong</strong>, because the internal reasoning was flawed.</blockquote>
<hr><h2>Example 2: Fraud Detection</h2>
<h3>Scenario</h3>
<p>A fraud detection AI might correctly flag a transaction as suspicious…<br> …but not because it recognised an unusual spending pattern or risky merchant behaviour.</p>
<p>Instead, it might be reacting to a completely irrelevant signal, such as:</p>
<ul><li>the customer using a VPN,</li><li>the device battery being low,</li><li>the transaction happening at a time that <em>coincidentally</em> appears in past fraud cases,</li><li>or the merchant’s name containing a word that often appears in fraudulent transactions.</li></ul>
<h3>What does this mean, and what are “warning signs”?</h3>
<ul><li>The transaction <strong>does get flagged.</strong></li><li>And yes—it <em>was</em> fraud.<br> So the output looks correct.</li></ul>
<p>But the <strong>reasoning is flawed</strong>.<br> The system used signals that do <strong>not</strong> actually indicate fraud in a reliable way.</p>
<h3>Why this causes real failures</h3>
<p>Next time:</p>
<ul><li>A legitimate customer uses a VPN → account gets frozen.</li><li>A traveler buys something late at night → card gets blocked.</li><li>A harmless merchant name matches a “fraud-like” pattern → false alerts everywhere.</li></ul>
<p>Meanwhile, real fraud might <strong>slip through</strong> because it doesn’t match those irrelevant correlations.</p>
<blockquote><strong>In summary: </strong>A system that behaves unpredictably and loses customer trust.</blockquote>
<hr><h2>What Is Explainable AI, and Why It Matters?</h2>
<p>AI often feels like a black box: it gives answers, but you don’t know why.<br> <strong>Explainable AI (XAI)</strong> fixes this by making the model “show its work.”</p>
<p>XAI helps you see:</p>
<ul><li>what information the model focused on</li><li>why it chose one decision over another</li><li>what changes would cause the result to flip</li></ul>
<p>If you don’t understand how an AI arrived at a decision, you can’t trust it, fix it, or detect mistakes.</p>
<hr><h2>Key Differences Between Explainable AI and Traditional AI</h2>
<h2>Traditional AI</h2>
<ul><li>Gives answers without showing logic</li><li>Hard to question or debug</li><li>Fine for simple or low-risk tasks</li></ul>
<h2>Explainable AI</h2>
<ul><li>Shows which features influenced the answer</li><li>Helps users evaluate and challenge decisions</li><li>Required for high-risk tasks like loans or fraud</li></ul>
<p><strong>Simple analogy:</strong><br> Traditional AI is the student who writes the answer with no steps.<br> Explainable AI shows every step — making errors easier to catch.</p>
<hr><h2>How Explainable AI Builds Trust and Confidence</h2>
<p>People trust systems they can understand.<br> Explainable AI:</p>
<ul><li>reveals whether the model’s behaviour makes sense</li><li>helps detect bias or unfair decisions</li><li>reduces guesswork for users</li><li>prevents models from acting unpredictably</li><li>gives humans control over automated outcomes</li></ul>
<p>If AI is making important decisions—like approving loans or blocking transactions—it must be explainable.</p>
<hr><h2>Explainability in Banking and Finance: Why It’s Non-Negotiable</h2>
<p>Banks cannot operate on blind decisions. Explainability is essential for:</p>
<h2>1. Loan Approvals</h2>
<p>Shows why someone was accepted or rejected.<br>Prevents unfair denials and teaches customers what to improve.</p>
<h2>2. Fraud Detection</h2>
<p>Explains why a transaction was blocked.<br>Prevents false alarms and avoids frustrating customers.</p>
<h2>3. Credit Scoring</h2>
<p>Ensures the model isn’t biased.<br>Lets teams verify whether the right financial signals were used.</p>
<h2>4. Risk Models</h2>
<p>Traders and analysts need to know why something is labelled “high risk.”<br>Explainability prevents catastrophic misjudgments.</p>
<h2>5. Regulatory Compliance</h2>
<p>Governments require explanations for automated decisions.<br>If a model can’t explain itself, banks legally can’t use it.</p>
<p><strong>Explainability isn’t a bonus feature — it’s a safety requirement.</strong></p>
<hr><h2>Conclusion</h2>
<p>Explainable AI makes sure AI systems don’t behave like secretive machines. It shows how decisions are made, helps experts catch mistakes, and ensures fairness—especially in critical fields like banking. If AI is going to influence real people’s lives, it must explain itself clearly and honestly. That’s the core idea behind explainable AI.</p>
