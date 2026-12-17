---
title: "How I Built My First Agent with LangChain Tools"
subtitle: "How an agent decides whether to use a tool or answer directly."
date: 2026-01-01
minutes: 5
series: agentic-systems
tags: ["LangChain", "Tools", "Python"]
description: "The smallest example that shows how an agent decides whether to answer directly or call a tool, built with LangChain and ChatOpenAI."
canonical_url: https://medium.com/@abhishekjunnarkar/how-i-built-my-first-agentic-example-using-langchain-tools-chatopenai-prompttemplate-and-agents-c8534935752b
medium_url: https://medium.com/@abhishekjunnarkar/how-i-built-my-first-agentic-example-using-langchain-tools-chatopenai-prompttemplate-and-agents-c8534935752b
full_text: false
image: https://miro.medium.com/v2/resize:fit:700/0*S4mDgR2LnUbrQ-rV.gif
---

![](https://miro.medium.com/v2/resize:fit:700/0*S4mDgR2LnUbrQ-rV.gif)

In this article, I am sharing my firsthand experience and answering the biggest agentic confusion:

**How does an agent decide whether it should answer a question directly or use a tool?**

I didn’t want a complex setup. I wanted the smallest possible example that would force an agent to _not guess_ and _not hallucinate_.

So I set myself a very simple objective.

## Objective

Create a minimal tool and execute an agent that can answer one question:

**“What is today’s date?”**

The key requirement was simple but strict:

- The agent must not guess the date
- The agent must not hallucinate
- The agent must fetch the date from the system clock

If this worked, I would clearly see how an agent decides whether it should use a tool or not.

## Creating a Tool the Agent Can Use

I started by creating a tool that an AI agent could call to ask Python for today’s date.

This tool does only one thing:

it returns the current date in `YYYY-MM-DD` format.

**Required imports**

```
from langchain.tools import Tool
from langchain_openai import ChatOpenAI
from langchain.agents import initialize_agent, AgentType
from langchain.prompts import PromptTemplate
from datetime import datetime
```

**Create the Tool**

```
today_tool = Tool(
   name="Date Today",
   func=lambda x: datetime.now().strftime("%Y-%m-%d"),
   description="Returns the current date",
)
```

## What Are Tools and Agents?

**Tools**

**Tools** extend what agents can do.

They allow agents to fetch real-time data, execute code, query external systems, and take actions.

Under the hood:

- Tools are callable…
