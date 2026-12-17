---
title: "The Hidden Machinery Behind Agentic AI, Part 2: A Hands-on LangChain Memory Demo"
subtitle: "How LangChain Fakes Memory, Reasoning, and Autonomy"
date: 2025-12-30
minutes: 5
series: agentic-systems
tags: ["LangChain", "Memory"]
description: "How LangChain simulates memory, reasoning and autonomy, built step by step in Python."
canonical_url: https://medium.com/@abhishekjunnarkar/the-hidden-machinery-behind-agentic-ai-81cb245c5de1
medium_url: https://medium.com/@abhishekjunnarkar/the-hidden-machinery-behind-agentic-ai-81cb245c5de1
full_text: false
---

## Part 2/2: A Step-By-Step Cookbook: Hands-on LangChain Memory Demo

> Continued from Part 1 article [Link](https://medium.com/@abhishekjunnarkar/the-hidden-machinery-behind-agentic-ai-586667d0a913) and Friend [link](https://medium.com/@abhishekjunnarkar/the-hidden-machinery-behind-agentic-ai-586667d0a913?sk=e78a247500f23c01700b549fd7b508e2)

### Environment Setup

Ensure you have Python 3.9+ and install the required libraries:

- Install: pip install langchain openai.
- Set environment variables (e.g., OPENAI\_API\_KEY, SERPAPI\_API\_KEY) in your shell or notebook.

```
OPENAI_API_KEY="<your key>"
OPENAI_API_BASE="<API Base>"
```

### Step 1: Load Environment Variables

```
from dotenv import load_dotenv
load_dotenv()
```

```
#Response
WARNING:dotenv.main:python-dotenv could not parse statement starting at line 2
WARNING:dotenv.main:python-dotenv could not parse statement starting at line 8
WARNING:dotenv.main:python-dotenv could not parse statement starting at line 10
WARNING:dotenv.main:python-dotenv could not parse statement starting at line 11
WARNING:dotenv.main:python-dotenv could not parse statement starting at line 12
WARNING:dotenv.main:python-dotenv could not parse statement starting at line 14
WARNING:dotenv.main:python-dotenv could not parse statement starting at line 15
WARNING:dotenv.main:python-dotenv could not parse statement starting at line 17
True # If your .env file contains your OpenAI key
```

You’re loading your API keys and config settings from a `.env` file instead of hardcoding them. This keeps sensitive data out of your code and avoids leaking keys if the notebook is shared.

**OpenAI Key**

If your `.env` file contains your OpenAI key, LangChain will automatically read it later when the LLM is initialized.

### Step 2: Install Required LangChain Libraries

```
!pip install -q langchain_openai==0.3.33 langchain==0.3.27 langchain-community==0.3.24
```

These exact versions make sure that:

- LangChain core functions behave consistently
- LangChain’s OpenAI wrapper works correctly
- Community tools and memory modules load without breaking
