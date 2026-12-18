---
title: "CrewAI Multi-Agent Workflow: Can Three Agents Write Better Than One?"
medium_title: "A Multi-Agent Content Workflow with CrewAI"
subtitle: "Planning, writing and editing as separate, coordinated agents."
date: 2026-01-24
minutes: 5
series: agentic-systems
tags: ["Multi-agent", "CrewAI", "Python"]
description: "Planning, writing and editing as separate agents: a working CrewAI pipeline where task execution and hand-offs are managed centrally."
canonical_url: https://medium.com/python-in-plain-english/a-multi-agent-generative-ai-workflow-for-content-creation-using-crewai-202d30fd0386
medium_url: https://medium.com/python-in-plain-english/a-multi-agent-generative-ai-workflow-for-content-creation-using-crewai-202d30fd0386
full_text: true
image: https://miro.medium.com/v2/resize:fit:1000/1*gw01Jgr71U13Yc5RCOvU9g.png
hook: >-
  Ask one AI model to plan, write and edit an article in a single prompt and you get something that's fine. Not great, not traceable, just fine. What happens if you split the job the way a real newsroom does?
questions:
  - "What does each agent, planner, writer and editor, actually do?"
  - "How does CrewAI hand work from one agent to the next?"
burning: "Is a crew of three agents really better than one, and what do you pay for it?"
plot: >-
  I built a sequential CrewAI pipeline. A planner analyses the topic and produces an outline. A writer turns it into a draft. An editor reviews and refines it. Each step consumes a concrete artefact from the one before, so every hand-off is visible.
climax: >-
  **Better structure, at a cost.** Separating roles gives traceability, separation of concerns and predictable outputs, while exposing the real trade-offs: coordination overhead and extensibility limits. Learn this simple sequential model first, then move to dynamic routing and adaptive collaboration.
---

<hr><p>Generative AI is no longer just a single chatbot answering questions on demand. Modern applications increasingly rely on <strong>structured, multi-agent systems</strong> where specialised AI components collaborate to produce higher-quality, more reliable outcomes.</p>
<figure><img src="https://cdn-images-1.medium.com/max/800/1*TRtkd4MCERrGvdDbwN2InA.png" alt="" loading="lazy"></figure>
<p>One practical example is AI-assisted content creation, where planning, writing, and editing are treated as distinct stages rather than a single prompt-response interaction.</p>
<figure><img src="https://cdn-images-1.medium.com/max/1200/1*gw01Jgr71U13Yc5RCOvU9g.png" alt="" loading="lazy"><figcaption>Sequential multi-agent generative architecture illustrating the flow of control and artifacts across planner, writer, and editor agents coordinated by a central orchestration layer.</figcaption></figure>
<p>This architecture demonstrates a <strong>sequential multi-agent workflow</strong> orchestrated by CrewAI, in which each agent has a clearly defined role and responsibility. A content planner first analyses the topic and produces a structured outline. That output is then passed to a writer agent that generates a draft, which is finally reviewed and refined by an editor agent. Each step consumes a concrete artifact from the previous stage, ensuring traceability, separation of concerns, and predictable execution.</p>
<hr><h3>Installation | Import | Initialize your agent</h3>
<pre>!pip install -q crewai==0.28.8 crewai_tools==0.1.6<br><br>from crewai import Agent, Task, Crew<br>from langchain_openai import ChatOpenAI<br><br><br>llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)</pre>
<h2>Agents</h2>
<h3>Planner Agent</h3>
<pre>planner = Agent(<br>   role="Content Planner",<br>   goal="Plan engaging and factually accurate content on {topic}",<br>   backstory="You're working on planning a blog article "<br>             "about the topic: {topic}."<br>             "You collect information that helps the "<br>             "audience learn something "<br>             "and make informed decisions. "<br>             "Your work is the basis for "<br>             "the Content Writer to write an article on this topic.",<br>   allow_delegation=False,<br>   llm=llm,<br>   verbose=True<br>)</pre>
<h3>Writer Agent</h3>
<pre>writer = Agent(<br>   role="Content Writer",<br>   goal="Write insightful and factually accurate "<br>        "opinion piece about the topic: {topic}",<br>   backstory="You're working on a writing "<br>             "a new opinion piece about the topic: {topic}. "<br>             "You base your writing on the work of "<br>             "the Content Planner, who provides an outline "<br>             "and relevant context about the topic. "<br>             "You follow the main objectives and "<br>             "direction of the outline, "<br>             "as provide by the Content Planner. "<br>             "You also provide objective and impartial insights "<br>             "and back them up with information "<br>             "provide by the Content Planner. "<br>             "You acknowledge in your opinion piece "<br>             "when your statements are opinions "<br>             "as opposed to objective statements.",<br>   allow_delegation=False,<br>   llm=llm,<br>   verbose=True<br>)</pre>
<h3>Editor Agent</h3>
<pre>editor = Agent(<br>   role="Editor",<br>   goal="Edit a given blog post to align with "<br>        "the writing style of the organisation. ",<br>   backstory="You are an editor who receives a blog post "<br>             "from the Content Writer. "<br>             "Your goal is to review the blog post "<br>             "to ensure that it follows journalistic best practices,"<br>             "provides balanced viewpoints "<br>             "when providing opinions or assertions, "<br>             "and also avoids major controversial topics "<br>             "or opinions when possible.",<br>   allow_delegation=False,<br>   llm=llm,<br>   verbose=True<br>)</pre>
<h2>Tasks</h2>
<p>By breaking content generation into discrete tasks and coordinating them through an orchestration layer, this approach mirrors how human editorial teams operate.</p>
<h3>Planning Task</h3>
<pre>plan = Task(<br>   description=(<br>       "1. Prioritise the latest trends, key players, "<br>           "and noteworthy news on {topic}.\n"<br>       "2. Identify the target audience, considering "<br>           "their interests and pain points.\n"<br>       "3. Develop a detailed content outline including "<br>           "an introduction, key points, and a call to action.\n"<br>       "4. Include SEO keywords and relevant data or sources."<br>   ),<br>   expected_output="A comprehensive content plan document "<br>       "with an outline, audience analysis, "<br>       "SEO keywords, and resources.",<br>   agent=planner,<br>)</pre>
<h3>Writing Task</h3>
<pre>write = Task(<br>    description=(<br>        "1. Use the content plan to craft a compelling "<br>            "blog post on {topic}.\n"<br>        "2. Incorporate SEO keywords naturally.\n"<br>  "3. Sections/Subtitles are properly named "<br>            "in an engaging manner.\n"<br>        "4. Ensure the post is structured with an "<br>            "engaging introduction, insightful body, "<br>            "and a summarizing conclusion.\n"<br>        "5. Proofread for grammatical errors and "<br>            "alignment with the brand's voice.\n"<br>    ),<br>    expected_output="A well-written blog post "<br>        "in markdown format, ready for publication, "<br>        "each section should have 2 or 3 paragraphs.",<br>    agent=writer,<br>)</pre>
<h3>Editing Task</h3>
<pre>edit = Task(<br>    description=("Proofread the given blog post for "<br>                 "grammatical errors and "<br>                 "alignment with the brand's voice."),<br>    expected_output="A well-written blog post in markdown format, "<br>                    "ready for publication, "<br>                    "each section should have 1 or 2 paragraphs.",<br>    agent=editor<br>)</pre>
<hr><blockquote>The primary challenge is not text generation, but control over how text is generated.</blockquote>
<h3>Crew AI</h3>
<p>This code instantiates a <strong>Crew object</strong>, which functions as the central orchestration mechanism within the CrewAI framework. The Crew is configured with a predefined set of agents and tasks, establishing a structured execution environment for a multi-agent generative workflow.</p>
<pre>crew = Crew(<br>    agents=[planner, writer, editor],<br>    tasks=[plan, write, edit],<br>    verbose=2<br>)</pre>
<p>The <code>agents</code> parameter specifies the collection of autonomous agents that participate in the system. In this configuration, the crew consists of three role-specialised agents: a planner, a writer, and an editor. Each agent encapsulates a distinct objective, contextual backstory, and a large language model instance, thereby enabling functional specialisation and clear separation of responsibilities.</p>
<p>The <code>tasks</code> parameter defines an ordered list of tasks that the crew is responsible for executing. Each task is explicitly associated with one of the agents and represents a discrete unit of work within the overall workflow. The ordering of tasks implicitly enforces a <strong>sequential execution model</strong>, whereby the output of each task is passed as input to subsequent tasks, forming a deterministic processing pipeline.</p>
<p>The <code>verbose</code> parameter controls the level of runtime logging and introspection. A value of <code>2</code> enables detailed execution traces, including task initiation, agent invocation, and intermediate outputs. This facilitates transparency, debugging, and reproducibility by allowing researchers or practitioners to observe how decisions and artifacts propagate through the system.</p>
<h3>Result</h3>
<p>The result is not just better content quality, but a system that is easier to reason about, debug, and extend. This introduction sets the foundation for understanding how agentic AI workflows move beyond simple prompts toward more scalable and production-ready generative systems.</p>
<pre>result = crew.kickoff(inputs={"topic": "Research Agentic Architectures to design autonomous systems."})</pre>
<h2>Conclusion</h2>
<p>As we can see, this example provides a clear and effective foundation for engineers seeking to understand agent-based generative AI architectures. By explicitly decomposing content generation into planning, writing, and editing stages, the system demonstrates how complex cognitive tasks can be modularized into well-defined computational units. The use of role-specialised agents, combined with task-level orchestration, illustrates core principles of agentic system design, including separation of concerns, deterministic execution, and artifact-based information flow.</p>
<p>From an engineering perspective, the architecture offers a practical entry point for reasoning about control flow, responsibility boundaries, and system observability in multi-agent environments. The deterministic, sequential execution model reduces conceptual complexity while preserving enough structure to expose key design trade-offs, such as coordination overhead and extensibility constraints. As such, the example enables engineers to focus on foundational concepts before engaging with more advanced features such as dynamic routing, conditional execution, or adaptive agent collaboration.</p>
