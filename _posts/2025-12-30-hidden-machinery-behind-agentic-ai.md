---
title: "LangChain Memory: How Does an Agent Actually Remember? (Hands-on, Part 2)"
medium_title: "The Hidden Machinery Behind Agentic AI, Part 2: A Hands-on LangChain Memory Demo"
subtitle: "How LangChain Fakes Memory, Reasoning, and Autonomy"
date: 2025-12-30
minutes: 5
series: agentic-systems
tags: ["LangChain", "Memory"]
description: "How LangChain simulates memory, reasoning and autonomy, built step by step in Python."
canonical_url: https://medium.com/@abhishekjunnarkar/the-hidden-machinery-behind-agentic-ai-81cb245c5de1
medium_url: https://medium.com/@abhishekjunnarkar/the-hidden-machinery-behind-agentic-ai-81cb245c5de1
full_text: true
hook: >-
  You ask a chatbot your name and it remembers. You start a new chat and it has no idea who you are. Large language models are stateless, so where does that memory actually live, and why does it vanish?
questions:
  - "How do you set up a LangChain memory demo step by step?"
  - "What happens when you ask a context-dependent question in a fresh chain?"
burning: "If the model itself remembers nothing, what really makes an agent reliable?"
plot: >-
  In this hands-on cookbook we load the keys, initialise the model, hold a conversation, then deliberately start a fresh chain and ask a question that should fail. Watching it fail is the lesson. Memory isn't in the model; it's a component you wire around it, alongside prompts, chains, tools and vector stores.
climax: >-
  **Better orchestration, not bigger models.** The LLM predicts, prompts instruct, chains control flow, agents coordinate, tools act, vector stores ground, and memory glues the context together. Put them together correctly and the system behaves reliably.
---

<hr><h2>Part 2/2: A Step-By-Step Cookbook: Hands-on LangChain Memory Demo</h2>
<blockquote>Continued from Part 1 article <a href="https://medium.com/@abhishekjunnarkar/the-hidden-machinery-behind-agentic-ai-586667d0a913">Link </a>and Friend <a href="https://medium.com/@abhishekjunnarkar/the-hidden-machinery-behind-agentic-ai-586667d0a913?sk=e78a247500f23c01700b549fd7b508e2">link</a></blockquote>
<h3>Environment Setup</h3>
<p>Ensure you have Python 3.9+ and install the required libraries:</p>
<ul><li>Install: pip install langchain openai.</li><li>Set environment variables (e.g., OPENAI_API_KEY, SERPAPI_API_KEY) in your shell or notebook.</li></ul>
<pre>OPENAI_API_KEY="&lt;your key&gt;"<br>OPENAI_API_BASE="&lt;API Base&gt;"</pre>
<h3>Step 1: Load Environment Variables</h3>
<pre>from dotenv import load_dotenv<br>load_dotenv()</pre>
<pre>#Response <br>WARNING:dotenv.main:python-dotenv could not parse statement starting at line 2<br>WARNING:dotenv.main:python-dotenv could not parse statement starting at line 8<br>WARNING:dotenv.main:python-dotenv could not parse statement starting at line 10<br>WARNING:dotenv.main:python-dotenv could not parse statement starting at line 11<br>WARNING:dotenv.main:python-dotenv could not parse statement starting at line 12<br>WARNING:dotenv.main:python-dotenv could not parse statement starting at line 14<br>WARNING:dotenv.main:python-dotenv could not parse statement starting at line 15<br>WARNING:dotenv.main:python-dotenv could not parse statement starting at line 17<br>True # If your .env file contains your OpenAI key</pre>
<p>You’re loading your API keys and config settings from a <code>.env</code> file instead of hardcoding them. This keeps sensitive data out of your code and avoids leaking keys if the notebook is shared.</p>
<p><strong>OpenAI Key</strong><br> If your <code>.env</code> file contains your OpenAI key, LangChain will automatically read it later when the LLM is initialized.</p>
<h3>Step 2: Install Required LangChain Libraries</h3>
<pre>!pip install -q langchain_openai==0.3.33 langchain==0.3.27 langchain-community==0.3.24</pre>
<p>These exact versions make sure that:</p>
<ul><li>LangChain core functions behave consistently</li><li>LangChain’s OpenAI wrapper works correctly</li><li>Community tools and memory modules load without breaking</li></ul>
<p><strong>What to expect</strong><br> The installation runs quietly because of <code>-q</code>, and once done, you’re ready to import LangChain components.</p>
<h3>Step 3: Clean Up Warnings (Optional)</h3>
<pre>import warnings<br>import logging</pre>
<pre>warnings.filterwarnings('ignore')<br>logging.getLogger('dotenv').setLevel(logging.ERROR) # Suppress dotenv specific warnings</pre>
<pre>from dotenv import load_dotenv<br>load_dotenv()<br>#Response True</pre>
<p>LangChain and OpenAI libraries can throw noisy warnings, especially about deprecations. Hiding them keeps the output readable for beginners.</p>
<h3>Step 4: Import the LangChain Components</h3>
<pre>from langchain import OpenAI, ConversationChain</pre>
<ul><li><code>OpenAI</code> → the LLM wrapper</li><li><code>ConversationChain</code> → the simple conversational memory chain</li></ul>
<h3>Step 5: Initialize the LLM</h3>
<pre>llm = OpenAI(temperature=0, openai_api_key='voc-someKey', openai_api_base='https://openai.XXXXXX.com/v1')<br>conversation = ConversationChain(llm=llm)</pre>
<pre>conversation = ConversationChain(llm=llm)</pre>
<ul><li><code>temperature=0</code> makes the model deterministic.</li><li>You create the first <code>ConversationChain</code>, which will hold memory for upcoming interactions.</li><li>This chain will keep track of the messages you send inside the same instance.</li></ul>
<h3>Step 6: Test the First Conversation</h3>
<pre>response1 = conversation.invoke("Tell me about the movie Inception.")<br>print(response1)</pre>
<p>You’re testing how the chain handles the first question and stores the answer in its internal buffer.</p>
<p><strong>Output</strong></p>
<pre>#Response (Note that the history is '' in the first conversation<br>{'input': 'Tell me about the movie Inception.', <br>'history': '', 'response': " Inception is a science fiction action film directed by Christopher Nolan. It was released in 2010 and stars Leonardo DiCaprio, Joseph Gordon-Levitt, and Ellen Page. The film follows a team of thieves who use technology to enter people's dreams and steal their secrets. It explores themes of reality, memory, and the power of the mind. The film was a critical and commercial success, grossing over $800 million worldwide. It also won four Academy Awards, including Best Cinematography and Best Visual Effects. Is there anything specific you would like to know about the movie?"}</pre>
<h3>Step 7: Test a Follow-Up Question Using Memory</h3>
<pre>response2 = conversation.invoke("Who directed it?")<br>print(response2)</pre>
<p>This is the moment that exposes conversational memory. The model interprets “the next” using the stored context from the previous question.</p>
<p>Output</p>
<pre>#Response (Note that the history is considered in the second conversation<br>{'input': 'Who directed it?', <br>'history': "Human: Tell me about the movie Inception.\nAI:  Inception is a science fiction action film directed by Christopher Nolan. It was released in 2010 and stars Leonardo DiCaprio, Joseph Gordon-Levitt, and Ellen Page. The film follows a team of thieves who use technology to enter people's dreams and steal their secrets. It explores themes of reality, memory, and the power of the mind. The film was a critical and commercial success, grossing over $800 million worldwide. It also won four Academy Awards, including Best Cinematography and Best Visual Effects. Is there anything specific you would like to know about the movie?", <br>'response': ' Christopher Nolan directed Inception. He is known for his complex and visually stunning films, such as The Dark Knight trilogy and Interstellar. He also wrote the screenplay for Inception, which took him over 10 years to develop.'<br>}</pre>
<h3>Step 8: Start a Fresh Conversation Chain</h3>
<pre>conversation2 = ConversationChain(llm=llm)</pre>
<p>A new chain instance means a completely isolated memory buffer.<br>- No prior context.<br>- No history.</p>
<p><strong>What to expect</strong><br>This sets the stage for observing how LangChain resets memory between chains.</p>
<h3>Step 9: Ask a Context-Dependent Question That Should Fail</h3>
<pre>response1 = conversation2.invoke("what is my name?")<br>response1</pre>
<p>You’re intentionally testing a question that requires past history the model doesn’t have.</p>
<p><strong>What to expect</strong><br> The model won’t know the answer.<br> It may guess or say it doesn’t have enough information.<br> This proves memory is not global.</p>
<h3>Step 10: Ask a Second Basic Question With No Previous Context</h3>
<pre>response2 = conversation2.invoke("what is the date today?")<br>response2</pre>
<p>This reinforces the idea that the new chain has no carry-over knowledge and no implicit memory.</p>
<p><strong>What to expect</strong><br> You get a standalone answer, unrelated to anything you asked before.</p>
<h2>Conclusion</h2>
<p>If you take one thing from this entire walkthrough, let it be this: LLMs don’t magically become smart, coherent, or autonomous just because you call them “agents.” Everything that looks like reasoning, memory, or planning is really the result of careful engineering on top of a model that fundamentally has no awareness of the past and no understanding of its own actions. LangChain works because it forces structure onto something that is, by default, completely structureless.</p>
<p>All the “intelligence” — the planning, tool selection, multi-step workflows, context retention, and external data retrieval — comes from the scaffolding wrapped around it. Your chains, prompts, memory modules, vector stores, and tool integrations are the real engine. If any one of those pieces is sloppy, your entire system collapses into contradictions, hallucinations, or random guesses.</p>
<p>LangChain just gives you the building blocks:</p>
<ul><li>LLM as the prediction engine</li><li>Prompts as the instruction layer</li><li>Chains as the control flow</li><li>Agents as the coordination logic</li><li>Tools as the action layer</li><li>Memory as the glue holding context together</li><li>Vector stores as the retrieval backbone for factual grounding</li></ul>
<p>Put them together correctly, and you get a system that behaves reliably and predictably.</p>
<p>My last line is:</p>
<blockquote>Reliable AI isn’t about bigger models. It’s about better orchestration.</blockquote>
