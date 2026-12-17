---
title: "Generative AI for schema conversion"
date: 2025-08-06
minutes: 2
series: builders-notebook
tags: ["AWS DMS", "Migration", "GenAI"]
description: "Imagine you’re stuck with a migration project — long setups, complex manual conversions, and countless hours spent transforming database schemas. Now, what if I told you that AWS"
canonical_url: https://medium.com/@abhishekjunnarkar/generative-ai-for-schema-conversion-73945baf7eff
medium_url: https://medium.com/@abhishekjunnarkar/generative-ai-for-schema-conversion-73945baf7eff
full_text: false
image: https://miro.medium.com/v2/resize:fit:700/0*yTKAlpyI6zXy2HKY
---

> _Imagine you’re stuck with a migration project — long setups, complex manual conversions, and countless hours spent transforming database schemas. Now, what if I told you that AWS has found a way to turn this nightmare into a seamless, cost-effective, and automated journey?_

![](https://miro.medium.com/v2/resize:fit:700/0*yTKAlpyI6zXy2HKY)

Photo by [Nubelson Fernandes](https://unsplash.com/@nublson?utm_source=medium&utm_medium=referral) on [Unsplash](https://unsplash.com/?utm_source=medium&utm_medium=referral)

AWS DMS Schema Conversion with Generative AI (available since Dec 2024) is simplifying migration from commercial engines like Microsoft SQL Server to Amazon Aurora PostgreSQL and Amazon RDS for PostgreSQL.

Generative AI can convert up to 90% of your schema, including complex objects like stored procedures and triggers — accelerating your migration projects.

Supports Amazon RDS, Aurora, MySQL, PostgreSQL, Db2, and Redshift.

![](https://miro.medium.com/v2/resize:fit:700/1*O2q6QKlFtFh73nkXg6MC6g.png)

source: [https://d2908q01vomqb2.cloudfront.net/887309d048beef83ad3eabf2a79a64a389ab1c9f/2024/11/20/DBBLOG-4393-img1.png](https://d2908q01vomqb2.cloudfront.net/887309d048beef83ad3eabf2a79a64a389ab1c9f/2024/11/20/DBBLOG-4393-img1.png)

> I know how frustrating it can be to face endless hurdles while trying to migrate complex databases — the time lost, the manual effort, and the stress of getting everything right. But imagine if all that effort could be minimized, leaving you to focus on what really matters

When I first tried AWS DMS Schema Conversion with Virtual Mode and Generative AI, I was genuinely impressed by how seamless and efficient the process was.

I was able to start my schema assessment and conversion without needing to connect to the target databases right away, which was a game-changer. Not only did this save a ton of time, but it also helped me reduce infrastructure costs since I didn’t need to provision databases up front. I could plan and evaluate everything before diving into the actual migration.

The real magic happened when I tested Generative AI for Schema Conversion. AWS DMS now uses AI to handle some of the most complex tasks — like converting stored procedures, functions, and triggers. In the past, this was a manual nightmare. But with this feature, up to 90% of the schema was automatically converted, significantly accelerating my migration project.

**Have you already tried AWS DMS with Generative AI? How has it improved your migration process? Happy to know in the comments below.**

I strongly recommend you try this tool for your next migration project.

More details here: [https://aws.amazon.com/blogs/database/new-accelerate-database-modernization-with-generative-ai-using-aws-database-migration-service-schema-conversion/](https://aws.amazon.com/blogs/database/new-accelerate-database-modernization-with-generative-ai-using-aws-database-migration-service-schema-conversion/)
