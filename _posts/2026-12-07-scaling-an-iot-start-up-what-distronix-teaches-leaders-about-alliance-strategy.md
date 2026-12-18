---
title: "IoT Start-up Scaling: How Did Alliances Beat Hiring Sprees at Distronix?"
medium_title: "Scaling an IoT Start-up: What Distronix Teaches Leaders About Alliance Strategy"
subtitle: "A tiny Indian IIoT start-up grew its revenue about 150x between FY2015–16 and FY2018–19 by partnering instead of hiring. Here is how it did it, and the question it still had to answer."
date: 2026-12-07
minutes: 6
series: strategy-and-economics
tags: ["Innovation", "Case study"]
description: "A tiny Indian IIoT start-up grew its revenue about 150x between FY2015–16 and FY2018–19 by partnering instead of hiring. Here is how it did it, and the question it still had to answer."
canonical_url: https://medium.com/@realagentic/scaling-an-iot-start-up-what-distronix-teaches-leaders-about-alliance-strategy-27e8b6251f38
medium_url: https://medium.com/@realagentic/scaling-an-iot-start-up-what-distronix-teaches-leaders-about-alliance-strategy-27e8b6251f38
full_text: true
image: https://cdn-images-1.medium.com/max/1024/0*Gg9VODDpWa6zHeme.png
hook: >-
  December 2017. A small Indian IIoT start-up celebrates its third birthday, having survived when 38% of start-ups don't. Then the design lead asks the founders a blunt question: what next? Why should we stay? How does a tiny company scale faster than it can hire?
questions:
  - "What four walls stood between Distronix and scale?"
  - "Which three alliances did it build instead of three hiring sprees?"
burning: "How far did partnering instead of hiring actually take Distronix, and what problem did it create?"
plot: >-
  Distronix built sensors and software that watch motors, fans and conveyor belts in factories. To grow, it needed hardware manufacturing, talent and market reach, each a wall a start-up can't climb alone. Rather than hire for each, it partnered: an electronics manufacturer, colleges and consultancies. As the partner count rose, so did revenue.
climax: >-
  **Revenue grew about 150 times between FY2015–16 and FY2018–19**, but it left an open dilemma: how do you manage alliances when the technology stack keeps moving? When the market moves faster than you can hire, **your partners become part of your architecture**, so design them with the same care.
---

<figure><img alt="" src="https://cdn-images-1.medium.com/max/1024/0*Gg9VODDpWa6zHeme.png" /><figcaption>Reference: <a href="https://innovationatwork.ieee.org/what-makes-a-city-smart/">https://innovationatwork.ieee.org/what-makes-a-city-smart/</a></figcaption></figure>

<p><strong>Who this is for:</strong> founders, CTOs, CIOs and business leaders who have to scale a technology business faster than they can hire. This is a plain-language walk-through of the teaching case <em>Scaling an Internet of Things start-up: Can alliance strategy help?</em> by Dipankar Chakrabarti, Soumya Sarkar and Arindam Mukherjee (IIM Ranchi), published in the <em>Journal of Information Technology Teaching Cases</em> (2022, Vol. 12(1), pp. 43–49).</p>

<h2>The “what next?” moment</h2>

<p>In December 2017, Distronix threw a party for its third anniversary. The company built Industrial Internet of Things (IIoT) solutions: sensors and software that watch motors, fans and conveyor belts in factories. It was profitable enough to survive, which is already rare; the case notes that 38% of start-ups fail within three years.</p>

<p>Then the design lead asked the founders a blunt question: <em>“What next? Why should we stick to Distronix? … are we aiming to reach the next orbit?”</em> Others at the table nodded.</p>

<p>Rohit, the founder, had started the company in 2014 at 26, after internships at Renesas and SAP Labs in Palo Alto. He had spent years convincing Indian companies that IoT was worth trying, using small proofs of concept built around each customer’s pain points. By 2016 that produced a steady flow of small fixed-fee projects. But project-by-project work has a ceiling, and his best people could see it.</p>

<p>After brainstorming with the team and mentors, the founders set a stretch target: grow from about USD 1 million to <strong>USD 10 million in revenue in four years</strong>. Mentors agreed three levers mattered most: enough technical talent, faster customer acquisition, and a <strong>platform-based business model</strong> instead of one-off projects. Just as important, ad hoc processes had to become formal ones.</p>

<blockquote><em>“We were tasting success and became confident about our progress. That meeting gave me a rude shock.” — Rohit</em></blockquote>

<h2>Four walls in the way of scale</h2>

<p>Rohit’s core team spent a month on root-cause analysis, coached by mentors in “issue-based problem solving.” They found four walls.</p>

<ol><li><strong>The technology was immature.</strong> IIoT had few standard protocols. The team used HTTP POST to move machine data, but on weak factory networks the heavy protocol lost data, and SSL would not run on 16-KB RAM microcontrollers.</li><li><strong>Hardware was imported and unreliable.</strong> Rugged IP69K-rated sensors were not made in India. Importing them was costly, slow and gave Distronix no control over quality.</li><li><strong>Talent was scarce and leaving.</strong> Each project needed different skills, IIoT skills were rare, and limited growth pushed people out the door.</li><li><strong>Market reach was tiny.</strong> A lean sales team could not reach clients across regions, let alone abroad.</li></ol>

<p>The technology wall was solved in-house. The team moved to <strong>MQTT</strong>, a lightweight publish-subscribe protocol, with custom encryption down to the embedded layer. The case notes HTTP can send about seven times more bytes than MQTT in these machine-to-machine settings, and MQTT runs on cheap microcontrollers. They also designed reusable blueprints for standard use cases, such as predictive maintenance of motors, fans and conveyor belts. That is the first step from projects toward a platform.</p>

<p>The other three walls needed something Distronix did not own.</p>

<h2>Three alliances instead of three hiring sprees</h2>

<p>Rather than build a factory, hire a big sales force and stockpile specialists, Distronix chose partners for each gap.</p>

<figure><img alt="" src="https://cdn-images-1.medium.com/max/1024/1*vld97X8vjdAM7E1Wffg7hw.png" /></figure>

<p><strong>Hardware.</strong> Rohit’s father, an engineer, suggested using EMS companies instead of importing. The team set criteria (wireless sensor production, quality control, skilled staff), evaluated six EMS providers and picked two that already supplied the aviation industry. A plastic molder was chosen through a proof of concept. Both EMS firms were much larger than Distronix, so Rohit sold them on a benefit analysis: whoever learned IIoT sensors early in India would win later. He then treated these partners almost like his own employees.</p>

<p><strong>Talent.</strong> Distronix trained “would-be” graduates through college alliances and kept them with perks such as flexi-work and optional Fridays. The team also proposed sharing specialists with partners: <em>“it is impossible to have all the skills available on our payroll.”</em></p>

<p><strong>Market reach.</strong> Instead of growing the sales team, Distronix screened India’s IT and consulting firms for emerging-tech wins. Rohit’s pitch was simple: <em>“we provide you option for doing end to end consulting and implementation, and we also provide you agility in implementation.”</em> Consultants advised clients on digital transformation, and Distronix built the IIoT systems that came out of that work. Proof-of-concept deals with two IT majors and a Big 4 firm, delivered on time and with high quality, turned into lasting partnerships.</p>

<p>The idea underneath is <strong>co-specialisation</strong>: over time, Distronix’s assets and its partners’ assets become worth more together than apart, which is hard for competitors to copy.</p>

<p>The founders also did not sign everything at once. Too many new partners could destabilise delivery and lose clients, so they prioritised, starting with hardware and then market reach.</p>

<h2>The numbers: Revenue grew with the partner count</h2>

<p>As partners went from 3 to 70, total revenue rose from INR 0.4 million to INR 60 million (about USD 0.8 million). Revenue co-created with partners reached INR 12 million, a fifth of the total.</p>

<figure><img alt="" src="https://cdn-images-1.medium.com/max/1024/1*E9Q4ZvKxVgNX5AstURk_sQ.png" /></figure>

<p><em>Source: Figure 1, “Impact of alliance strategy on revenue,” in the case. The case’s narrative quotes slightly different round figures (about half a million, then “1 million USD”), so treat these as indicative.</em></p>

<p>Read this carefully. The chart shows that revenue and partner count rose together; it does not prove partners caused all of it. Still, the direct co-creation revenue grew 600x, far faster than the business overall.</p>

<h2>The open dilemma: managing alliances in a moving tech stack</h2>

<p>The case ends at a crossroads, not a victory lap. It took Distronix over two years to build a course-corrected business plan, and the strategy now needs constant review.</p>

<ul><li><strong>Technology keeps shifting.</strong> Cloud and fog computing, and customers who want analytics in the cloud but operations data on-premise, point toward newer protocols such as CoAP or DDS. MQTT may not be the end state.</li><li><strong>Partners can fall behind.</strong> If the EMS vendors do not upgrade their skills, the hardware alliance becomes a liability.</li><li><strong>Power is uneven.</strong> Distronix is the small partner to IT majors and a Big 4 firm. Research cited in the case (Wang, 2011) suggests a small firm in that position must actively learn from its larger partners and build alliance experience to stay innovative.</li><li><strong>Alliance management is the weak stage.</strong> Using Bronder and Pritzl’s four phases (decide, configure, select partners, manage), Distronix did well on the first three. Managing performance is next.</li></ul>

<p>Rohit formed a core strategy team to keep refreshing the plan, but the team was unsure what process to follow.</p>

<h2>Questions the case asks you to work through</h2>

<ol><li>Which components should an alliance strategy with hardware manufacturers include?</li><li>How should Distronix get the most from consulting partners, given the power gap?</li><li>Should it move from MQTT to CoAP or DDS, and how should it manage that change for customers?</li><li>What would a blueprint for predictive maintenance of an electric motor look like?</li><li>Which skills will it need as the technology stack changes?</li><li>Which of those skills should be in-house, and which should come from alliances?</li><li>How should it move new customers from manual processes to IIoT-based control?</li><li>Which KPIs should measure each alliance’s performance?</li><li>What are the risks of these alliances, and how can they be reduced?</li></ol>

<h2>Five lessons for technology leaders</h2>

<ol><li><strong>Turn ad hoc partnerships into a strategy.</strong> Distronix had partners from day one, but growth came when alliances were planned against specific gaps.</li><li><strong>Fix what you can in-house first.</strong> The protocol problem was solved by Distronix’s own engineers. Alliances filled the gaps it could not close alone.</li><li><strong>Make the big partner want you.</strong> A small firm needs a benefit case, proven expertise and flawless first delivery. Rohit’s proofs of concept did more than any pitch deck.</li><li><strong>Sequence your partners.</strong> Adding every alliance at once risks delivery. Prioritise, prove each one, then expand.</li><li><strong>Manage alliances like a product.</strong> Set KPIs, review them often and build technology change into partner agreements, or today’s advantage becomes tomorrow’s dependency.</li></ol>

<p>The bigger point for any CTO or CEO: when the market moves faster than you can hire, your partners become part of your architecture. Design them with the same care.</p>

<figure><img alt="" src="https://cdn-images-1.medium.com/max/1024/1*jGsBr-SCZXKxrNS6LxFEHA.png" /></figure>

<p><em>Source: Chakrabarti, D., Sarkar, S. and Mukherjee, A. (2022). </em><a href="https://doi.org/10.1177/2043886920986165"><em>Scaling an Internet of Things start-up: Can alliance strategy help?</em></a><em> Journal of Information Technology Teaching Cases, 12(1), 43–49. Quotes and figures are from the case; this article is a summary for discussion.</em></p>
