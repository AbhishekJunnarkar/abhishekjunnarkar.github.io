---
title: "Database Migration with GenAI: Can AWS Turn Months of Schema Rewrites Into Days?"
medium_title: "Using Generative AI to Convert Database Schemas"
date: 2025-08-06
minutes: 2
series: builders-notebook
tags: ["AWS DMS", "Migration", "GenAI"]
description: "How AWS DMS Schema Conversion with generative AI takes the manual grind out of moving from commercial engines to Aurora PostgreSQL."
canonical_url: https://medium.com/@abhishekjunnarkar/generative-ai-for-schema-conversion-73945baf7eff
medium_url: https://medium.com/@abhishekjunnarkar/generative-ai-for-schema-conversion-73945baf7eff
full_text: true
image: https://miro.medium.com/v2/resize:fit:700/0*yTKAlpyI6zXy2HKY
hook: >-
  Picture a migration project where the hardest part isn't moving the data. It's rewriting thousands of stored procedures and triggers by hand, one engine's dialect at a time, for months. What if most of that rewrite could be done before your first coffee?
questions:
  - "What exactly does AWS DMS Schema Conversion do with generative AI?"
  - "Which source and target engines does it support?"
burning: "How much of a real schema can it actually convert on its own?"
plot: >-
  Moving from a commercial engine such as Microsoft SQL Server to Aurora PostgreSQL has always meant long setups and manual conversions, with every complex object a small project of its own. Since December 2024, AWS has added generative AI to its schema conversion service. The promise is big, so the only fair test is a real schema.
climax: >-
  AWS puts it at **up to 90% of a schema, including complex objects like stored procedures and functions**, and in my own migration a large share of objects converted automatically. The last stretch still needs an engineer, but the months of grind shrink to the part that actually needs judgement.
---

<hr><blockquote><em>Imagine you’re stuck with a migration project — long setups, complex manual conversions, and countless hours spent transforming database schemas. Now, what if I told you that AWS has found a way to turn this nightmare into a seamless, cost-effective, and automated journey?</em></blockquote>
<figure><img src="https://cdn-images-1.medium.com/max/800/0*yTKAlpyI6zXy2HKY" alt="" loading="lazy"><figcaption>Photo by <a href="https://unsplash.com/@nublson?utm_source=medium&amp;utm_medium=referral">Nubelson Fernandes</a> on <a href="https://unsplash.com?utm_source=medium&amp;utm_medium=referral">Unsplash</a></figcaption></figure>
<p>AWS DMS Schema Conversion with Generative AI (available since Dec 2024) is simplifying migration from commercial engines like Microsoft SQL Server to Amazon Aurora PostgreSQL and Amazon RDS for PostgreSQL.</p>
<p>Generative AI can convert up to 90% of your schema, including complex objects like stored procedures and functions — accelerating your migration projects.</p>
<p><em>Updated 31 December 2026: AWS’s <a href="https://aws.amazon.com/about-aws/whats-new/2024/12/aws-dms-schema-conversion-generative-ai/">launch announcement</a> also named triggers, but its <a href="https://docs.aws.amazon.com/dms/latest/userguide/schema-conversion-convert.databaseobjects.html">current user guide</a> lists them as not supported by the generative AI option. Plan to handle triggers separately.</em></p>
<p>Supports Amazon RDS, Aurora, MySQL, PostgreSQL, Db2, and Redshift.</p>
<figure><img src="https://cdn-images-1.medium.com/max/800/1*O2q6QKlFtFh73nkXg6MC6g.png" alt="" loading="lazy"><figcaption>source:<a href="https://d2908q01vomqb2.cloudfront.net/887309d048beef83ad3eabf2a79a64a389ab1c9f/2024/11/20/DBBLOG-4393-img1.png">https://d2908q01vomqb2.cloudfront.net/887309d048beef83ad3eabf2a79a64a389ab1c9f/2024/11/20/DBBLOG-4393-img1.png</a></figcaption></figure>
<blockquote>I know how frustrating it can be to face endless hurdles while trying to migrate complex databases — the time lost, the manual effort, and the stress of getting everything right. But imagine if all that effort could be minimised, leaving you to focus on what really matters</blockquote>
<p>When I first tried AWS DMS Schema Conversion with Virtual Mode and Generative AI, I was genuinely impressed by how seamless and efficient the process was.</p>
<p>I was able to start my schema assessment and conversion without needing to connect to the target databases right away, which was a game-changer. Not only did this save a ton of time, but it also helped me reduce infrastructure costs since I didn’t need to provision databases up front. I could plan and evaluate everything before diving into the actual migration.</p>
<p>The real magic happened when I tested Generative AI for Schema Conversion. AWS DMS now uses AI to handle some of the most complex tasks — like converting stored procedures and functions. In the past, this was a manual nightmare. But with this feature, up to 90% of the schema was automatically converted, significantly accelerating my migration project.</p>
<p><strong>Have you already tried AWS DMS with Generative AI? How has it improved your migration process? Happy to know in the comments below.</strong></p>
<p>I strongly recommend you try this tool for your next migration project.</p>
<p>More details here: <a href="https://aws.amazon.com/blogs/database/new-accelerate-database-modernization-with-generative-ai-using-aws-database-migration-service-schema-conversion/">https://aws.amazon.com/blogs/database/new-accelerate-database-modernization-with-generative-ai-using-aws-database-migration-service-schema-conversion/</a></p>
