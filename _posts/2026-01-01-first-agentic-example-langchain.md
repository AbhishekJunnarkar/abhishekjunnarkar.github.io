---
title: "LangChain Agents: How Did I Build My First Agent With Tools?"
medium_title: "How I Built My First Agent with LangChain Tools"
subtitle: "How an agent decides whether to use a tool or answer directly."
date: 2026-01-01
minutes: 5
series: agentic-systems
tags: ["LangChain", "Tools", "Python"]
description: "The smallest example that shows how an agent decides whether to answer directly or call a tool, built with LangChain and ChatOpenAI."
canonical_url: https://medium.com/@abhishekjunnarkar/how-i-built-my-first-agentic-example-using-langchain-tools-chatopenai-prompttemplate-and-agents-c8534935752b
medium_url: https://medium.com/@abhishekjunnarkar/how-i-built-my-first-agentic-example-using-langchain-tools-chatopenai-prompttemplate-and-agents-c8534935752b
full_text: true
image: https://miro.medium.com/v2/resize:fit:700/0*S4mDgR2LnUbrQ-rV.gif
hook: >-
  Ask an AI model today's date and it may answer confidently, and wrongly, because it is guessing from training data. So how does an agent know when to stop guessing and go and check?
questions:
  - "What is the smallest tool you can give an agent?"
  - "What do the execution logs reveal about how it thinks?"
burning: "How does an agent decide whether to answer directly or use a tool?"
plot: >-
  I set myself a deliberately tiny objective: one tool that returns the date from the system clock, and an agent that must use it. No guessing, no hallucinating. I built the tool, wrote the prompt template, initialised ChatOpenAI, created the agent and ran it, then read every line of the logs.
climax: >-
  **The tool's description and the prompt decide it.** The agent reads what each tool says it does and reasons about whether the question needs it; a clear description turns guessing into fetching. That is the whole agentic loop in miniature.
---

<hr><figure><img src="https://cdn-images-1.medium.com/max/800/0*S4mDgR2LnUbrQ-rV.gif" alt="" loading="lazy"></figure>
<p>In this article, I am sharing my firsthand experience and answering the biggest agentic confusion:</p>
<p><strong>How does an agent decide whether it should answer a question directly or use a tool?</strong></p>
<p>I didn’t want a complex setup. I wanted the smallest possible example that would force an agent to <em>not guess</em> and <em>not hallucinate</em>.</p>
<p>So I set myself a very simple objective.</p>
<hr><h2>Objective</h2>
<p>Create a minimal tool and execute an agent that can answer one question:</p>
<p><strong>“What is today’s date?”</strong></p>
<p>The key requirement was simple but strict:</p>
<ul><li>The agent must not guess the date</li><li>The agent must not hallucinate</li><li>The agent must fetch the date from the system clock</li></ul>
<p>If this worked, I would clearly see how an agent decides whether it should use a tool or not.</p>
<hr><h2>Creating a Tool the Agent Can Use</h2>
<p>I started by creating a tool that an AI agent could call to ask Python for today’s date.</p>
<p>This tool does only one thing:<br> it returns the current date in <code>YYYY-MM-DD</code> format.</p>
<p><strong>Required imports</strong></p>
<pre>from langchain.tools import Tool<br>from langchain_openai import ChatOpenAI<br>from langchain.agents import initialize_agent, AgentType<br>from langchain.prompts import PromptTemplate<br>from datetime import datetime</pre>
<p><strong>Create the Tool</strong></p>
<pre>today_tool = Tool(<br>   name="Date Today",<br>   func=lambda x: datetime.now().strftime("%Y-%m-%d"),<br>   description="Returns the current date",<br>)</pre>
<hr><h2>What Are Tools and Agents?</h2>
<p><strong>Tools</strong></p>
<p><strong>Tools</strong> extend what agents can do.<br>They allow agents to fetch real-time data, execute code, query external systems, and take actions.</p>
<p>Under the hood:</p>
<ul><li>Tools are callable functions</li><li>They have defined inputs and outputs</li><li>Their descriptions are passed to the language model</li></ul>
<p>The model decides <em>when</em> to invoke a tool based purely on text.</p>
<p><strong>Agents</strong></p>
<p><strong>Agents</strong> combine:</p>
<ul><li>A language model</li><li>A set of tools</li><li>A control loop</li></ul>
<p>This allows them to reason about a task, decide which tool to use, and work iteratively toward a solution.</p>
<hr><h2>Creating a Prompt Template</h2>
<p>Next, I needed a prompt that explicitly allows tool usage.</p>
<pre>template = """You are a helpful assistant who can use tools to answer user's questions.<br>You can use the Date Today tool to get the current date. Question: {question}"""</pre>
<p>This template does two things:</p>
<ul><li>It tells the model tools are allowed</li><li>It points the model toward the correct tool</li></ul>
<hr><h2>Creating the Prompt</h2>
<pre>prompt = PromptTemplate(<br>   template=template,<br>   input_variables=["question"],<br>)</pre>
<p>Using a prompt template allows dynamic questions to be passed into the same structure.</p>
<hr><h2>Initializing the LLM</h2>
<pre>llm = ChatOpenAI(temperature=0)</pre>
<p>The temperature is set to zero to keep the output deterministic and reduce randomness.</p>
<hr><h2>Creating the Agent</h2>
<pre>agent = initialize_agent(<br>   tools=[today_tool],<br>   llm=llm,<br>   agent=AgentType.ZERO_SHOT_REACT_DESCRIPTION,<br>   verbose=True<br>)</pre>
<p>The selected agent type is <code>ZERO_SHOT_REACT_DESCRIPTION</code>.</p>
<p>This means:</p>
<ul><li>No memory</li><li>No planning</li><li>No prior examples</li><li>Pure text-based reasoning using the ReAct pattern</li></ul>
<p>At runtime, the LLM is prompted with:</p>
<ul><li>The user question</li><li>The list of available tools</li><li>The tool descriptions</li></ul>
<hr><h2>Running the Agent</h2>
<pre>agent.run(prompt.format(question='what is the date today?'))</pre>
<p>When the agent runs, it reaches a key decision point:</p>
<blockquote><em>“I don’t know this. I should ask something else.”</em></blockquote>
<p>That decision to delegate is what makes this behaviour agentic.</p>
<hr><h2>Execution Logs</h2>
<pre>&gt; Entering new AgentExecutor chain...<br>I should use the Date Today tool to get the current date.<br>Action: Date Today<br>Action Input:<br>Observation: 2026-01-01<br>Thought: The current date is January 1, 2026.<br>Final Answer: January 1, 2026<br>&gt; Finished chain.<br>January 1, 2026</pre>
<p>This log shows a single ReAct loop where:</p>
<ul><li>The model selects a tool based on text matching</li><li>The tool executes a Python function</li><li>The output is returned as text</li><li>The model formats the final answer</li></ul>
<p>There is:</p>
<ul><li>No memory</li><li>No planning</li><li>No validation</li></ul>
<hr><h2>Complete Example</h2>
<pre>from langchain.tools import Tool<br>from langchain_openai import ChatOpenAI<br>from langchain.agents import initialize_agent, AgentType<br>from datetime import datetime<br><br># Tools<br>today_tool = Tool(<br>    name="Date Today",<br>    func=lambda x: datetime.now().strftime("%Y-%m-%d"),<br>    description="Returns the current date"<br>)<br><br>current_time_tool = Tool(<br>    name="Current Time",<br>    func=lambda x: datetime.now().strftime("%H:%M:%S"),<br>    description="Returns the current system time"<br>)<br><br>days_between_tool = Tool(<br>    name="Days Between",<br>    func=lambda x: "10",<br>    description="Returns number of days between two dates"<br>)<br><br># LLM<br>llm = ChatOpenAI(temperature=0)<br><br># Agent<br>agent = initialize_agent(<br>    tools=[today_tool, days_between_tool, current_time_tool],<br>    llm=llm,<br>    agent=AgentType.ZERO_SHOT_REACT_DESCRIPTION,<br>    verbose=True,<br>    handle_parsing_errors=True<br>)<br><br>agent.run("What is today's date?")</pre>
<p><strong>Execution Result</strong></p>
<pre>&gt; Entering new AgentExecutor chain...<br>I should start by getting the current date using the Date Today tool.<br>Action: Date Today<br>Action Input: x<br>Observation: 2026-01-02<br>Thought:Now that I have the current date, I can proceed to answer the user's questions. Let's get the current time next.<br>Action: Current Time<br>Action Input: x<br>Observation: 20:42:10<br>Thought:With the current time in hand, I can now answer the user's question about the date today.<br>Action: Date Today<br>Action Input: x<br>Observation: 2026-01-02<br>Thought:I now know the final answer to the user's question.<br>Final Answer: The date today is 2026-01-02.<br><br>&gt; Finished chain.<br>The date today is 2026-01-02.</pre>
<h2>What This Example Actually Shows</h2>
<ol><li>The agent does not <em>know</em> today’s date. It predicts that using a tool is the best next step.</li><li>“I should use the Date Today tool” is not logic. It is language generated based on training patterns.</li><li>The tool output is injected back as text<br> <code>Observation: 2026-01-01</code> becomes context for the next completion.</li><li>The final answer is still generated text<br> Even after using the tool, the LLM decides how to phrase the response.</li></ol>
<hr><h2>Final Takeaway</h2>
<p>This code teaches an AI how to ask Python for today’s date instead of lying about it.</p>
<p>This is not magic.<br>This is <strong>engineering</strong>.</p>
<p>This is the simplest hands-on agentic example that can be coded.</p>
<p>The best way to learn from it is to run it, let it fail, fix the issues, and repeat until it works correctly.</p>
<h2>Whats next?</h2>
<p>What if i ask another question to this agent?</p>
<ul><li>“What is the current week of the year?”</li><li>“What time is it right now?”</li></ul>
<p>Will this agent be able to answer it? does this needs to be tweaked? Do we need to tweak the prompt, or the Tools Description or something else?</p>
<p>Checkout my next story titled “<strong>ZERO_SHOT_REACT_DESCRIPTION vs CHAT_ZERO_SHOT_REACT_DESCRIPTION in LangChain: Agent Type Differences Explained”</strong> <a href="https://medium.com/@abhishekjunnarkar/zero-shot-react-description-vs-chat-zero-shot-react-description-in-langchain-agent-type-3ad90edd013a?postPublishedType=initial">here</a>.</p>
<hr><p><strong>Thanks for Reading! </strong>If you had fun, and you are looking for unboring experience, kindly checkout my other stories too.</p>
<p><strong><em>P.S.</em></strong><em> Have you ever tried hitting the clap button here on Medium more than once to see what happens? </em>❤️</p>
