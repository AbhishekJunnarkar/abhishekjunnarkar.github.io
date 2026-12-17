---
title: "CDC and zero-downtime database migration"
subtitle: "Copy the bulk once, stream the changes, and make the cutover boring"
description: "How full load plus change data capture moves a live database to a new engine without downtime, and what I learned building a self-service migration platform on AWS DMS."
shelf: field-manual
mode: practice
updated: 2026-12-17
related_stories: [generative-ai-schema-conversion]
---

## Concept {#concept}

Moving a live database is hard because it keeps changing while you copy it. **Change data capture (CDC)** solves that. You copy the existing data once (the **full load**), and while that copy runs, and afterwards, you capture every insert, update and delete from the source and replay it on the target. When the target has caught up, the two stay in step until you switch the application over.

There are three common ways to capture changes:

- **Log-based CDC** reads the database's own transaction log: redo and archive logs on Oracle, the binlog on MySQL, the write-ahead log on PostgreSQL. It adds little load to the source and misses nothing, which is why tools such as AWS DMS and Debezium use it.
- **Trigger-based CDC** writes each change to a side table. It is easy to understand but adds work to every write.
- **Query-based CDC** polls for rows with a newer timestamp. It is simple but misses deletes and puts load on the source.

A migration then follows a fixed sequence: assess the source, convert the schema (for a different engine, that means data types, sequences, large objects and stored code), run the full load, let CDC catch up until replication lag is near zero, validate, and cut over. Cutover is short: stop writes for a moment, let the last changes drain, point the application at the target, and keep the source untouched as the way back.

**Heterogeneous** migration, from one engine to another, adds the hard part. Types don't map one to one, large objects need special handling, and constraints and triggers usually have to be held back during the load and enabled afterwards.

## Diagram {#diagram}

<figure class="fm-figure" role="group" aria-labelledby="cdc-cap">
<svg viewBox="0 0 720 390" role="img" aria-label="An orchestrated workflow of pre-migration checks, access provisioning, full load plus CDC, validation and cutover, moving data from a source database through AWS DMS to Amazon RDS or Aurora">
<defs><marker id="cdc-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#4A78B0"/></marker></defs>
<text x="20" y="24" font-size="11" font-weight="600" letter-spacing="1.6" fill="#4A78B0">ORCHESTRATION · STEP FUNCTIONS AND LAMBDA</text>
<rect x="20" y="40" width="120" height="54" rx="14" fill="#fff" stroke="#CED5E0"/>
<text x="80" y="63" text-anchor="middle" font-size="12" font-weight="600" fill="#0F1B31">Pre-migration</text>
<text x="80" y="79" text-anchor="middle" font-size="12" font-weight="600" fill="#0F1B31">analysis</text>
<rect x="160" y="40" width="120" height="54" rx="14" fill="#fff" stroke="#CED5E0"/>
<text x="220" y="63" text-anchor="middle" font-size="12" font-weight="600" fill="#0F1B31">Verify source</text>
<text x="220" y="79" text-anchor="middle" font-size="12" font-weight="600" fill="#0F1B31">and target</text>
<rect x="300" y="40" width="120" height="54" rx="14" fill="#fff" stroke="#CED5E0"/>
<text x="360" y="63" text-anchor="middle" font-size="12" font-weight="600" fill="#0F1B31">Provision</text>
<text x="360" y="79" text-anchor="middle" font-size="12" font-weight="600" fill="#0F1B31">privileged access</text>
<rect x="440" y="40" width="120" height="54" rx="14" fill="#0F1B31"/>
<text x="500" y="63" text-anchor="middle" font-size="12" font-weight="600" fill="#fff">Full load</text>
<text x="500" y="79" text-anchor="middle" font-size="12" font-weight="600" fill="#fff">then CDC</text>
<rect x="580" y="40" width="120" height="54" rx="14" fill="#fff" stroke="#CED5E0"/>
<text x="640" y="63" text-anchor="middle" font-size="12" font-weight="600" fill="#0F1B31">Validate and</text>
<text x="640" y="79" text-anchor="middle" font-size="12" font-weight="600" fill="#0F1B31">cut over</text>
<line x1="140" y1="67" x2="157" y2="67" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#cdc-ar)"/>
<line x1="280" y1="67" x2="297" y2="67" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#cdc-ar)"/>
<line x1="420" y1="67" x2="437" y2="67" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#cdc-ar)"/>
<line x1="560" y1="67" x2="577" y2="67" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#cdc-ar)"/>
<line x1="500" y1="94" x2="400" y2="166" stroke="#4A78B0" stroke-width="1.4" stroke-dasharray="4 4" marker-end="url(#cdc-ar)"/>
<text x="20" y="150" font-size="11" font-weight="600" letter-spacing="1.6" fill="#4A78B0">DATA PATH</text>
<rect x="20" y="170" width="170" height="70" rx="16" fill="#fff" stroke="#CED5E0"/>
<text x="105" y="200" text-anchor="middle" font-size="14" font-weight="600" fill="#0F1B31">Source database</text>
<text x="105" y="220" text-anchor="middle" font-size="11.5" fill="#59627E">on-premises, any engine</text>
<line x1="190" y1="205" x2="272" y2="205" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#cdc-ar)"/>
<text x="231" y="196" text-anchor="middle" font-size="11" fill="#4D5B77">log</text>
<rect x="275" y="170" width="170" height="70" rx="16" fill="rgba(74,120,176,.1)" stroke="#4A78B0"/>
<text x="360" y="200" text-anchor="middle" font-size="14" font-weight="600" fill="#0F1B31">AWS DMS</text>
<text x="360" y="220" text-anchor="middle" font-size="11.5" fill="#59627E">replication, Terraform-built</text>
<line x1="445" y1="205" x2="527" y2="205" stroke="#4A78B0" stroke-width="1.6" marker-end="url(#cdc-ar)"/>
<rect x="530" y="170" width="170" height="70" rx="16" fill="#fff" stroke="#CED5E0"/>
<text x="615" y="200" text-anchor="middle" font-size="14" font-weight="600" fill="#0F1B31">Amazon RDS / Aurora</text>
<text x="615" y="220" text-anchor="middle" font-size="11.5" fill="#59627E">target engine, plus S3</text>
<text x="20" y="282" font-size="11" font-weight="600" letter-spacing="1.6" fill="#4A78B0">TIMELINE</text>
<rect x="20" y="296" width="290" height="40" rx="12" fill="rgba(74,120,176,.16)"/>
<text x="165" y="321" text-anchor="middle" font-size="12.5" font-weight="600" fill="#0F1B31">Full load: bulk copy</text>
<rect x="314" y="296" width="270" height="40" rx="12" fill="rgba(74,120,176,.3)"/>
<text x="449" y="321" text-anchor="middle" font-size="12.5" font-weight="600" fill="#0F1B31">CDC: catch up until lag is near zero</text>
<rect x="588" y="296" width="112" height="40" rx="12" fill="#0F1B31"/>
<text x="644" y="321" text-anchor="middle" font-size="12.5" font-weight="600" fill="#fff">Cutover</text>
<line x1="20" y1="352" x2="584" y2="352" stroke="#59627E" stroke-width="1.2"/>
<text x="302" y="372" text-anchor="middle" font-size="11.5" fill="#4D5B77">the source stays live and writable throughout; it remains the way back</text>
</svg>
<figcaption id="cdc-cap">Checks and access come before any data moves. The cutover is the only moment the application notices.</figcaption>
</figure>

## Where I used it {#practice}

From 2021 to 2025 at J.P. Morgan, my team built, optimised and extended an internal migration platform on **AWS Database Migration Service** for heterogeneous, cross-engine migration. My role was building and owning the platform; application teams across the firm used it to run their own migrations.

Through it, **more than 50 applications across more than 10 product lines** moved from on-premises and mixed database estates to AWS (RDS, Aurora and S3) **with zero downtime and full data integrity**.

The parts I designed or led:

- **Full-load and CDC migration patterns**, so teams followed one tested route rather than inventing their own.
- **Terraform automation for DMS**, so replication infrastructure was created the same way every time.
- **An orchestrated workflow** in AWS Step Functions with custom Lambda functions, covering the steps people tend to skip under pressure: pre-migration analysis, verification of the source and target databases, and provisioning of privileged access before a migration starts.
- **IOPS benchmarking and workload profiling**, which **improved migration efficiency by 30%**. Sizing from measurement, not from guesswork, was the single most useful habit.

Around it, the operating model changed too: from programme-led delivery to a self-service internal developer platform, with reusable Terraform golden paths for 50+ applications that **cut provisioning time by 85%**.

## Trade-offs I'd defend {#tradeoffs}

**Full load plus CDC over a dump-and-restore.** A dump is simpler, but its downtime grows with the data, and someone has to tell the business how long. CDC costs more to set up and run, and it turns the outage into a cutover measured in moments. For systems people depend on all day, that trade is easy.

**A self-service platform over a central migration team.** A central team keeps control but becomes the queue. A platform scales to many teams at once, as long as the guardrails are built into the workflow: checks that must pass and access that is provisioned before anything starts, not a checklist in a wiki.

**Validation depth is a cost decision.** Row counts are cheap and catch gross errors. Checksums by key range catch silent corruption. A full row-by-row comparison is slow and expensive. Match the depth to the data: reference data can take counts, while financial records deserve more.

**Measure throughput, don't guess it.** Storage IOPS, instance size, how many tables load in parallel and how large objects are handled decide the speed. Benchmarking a representative workload first is slower on day one and faster on every day after.

**One tool for many engine pairs.** Engine-native replication is often faster for a like-for-like move. A single platform on DMS gives every team the same route for many source and target combinations, which matters more when the goal is fifty migrations, not one.

**Keep the way back open.** Leave the source untouched and authoritative until the target has proven itself in production. Reverse replication is possible but adds complexity, so decide up front how long the fallback window is.

## Questions I'd ask in a design review {#questions}

<details class="fm-q"><summary>How does CDC actually capture changes?</summary><div>
<p>The best way is from the transaction log the database already writes for its own recovery. The CDC reader follows the log from a known position, turns each committed change into an insert, update or delete event, and applies it to the target in commit order. Because it reads the log rather than the tables, it adds little load and doesn't miss deletes.</p>
</div></details>

<details class="fm-q"><summary>How do you prove nothing was lost or changed?</summary><div>
<p>In layers. Row counts per table after the full load, checksums or hashes by key range to catch differences inside rows, and a check that replication lag has reached zero before cutover. Then application-level checks: run key business queries on both sides and compare. Validation steps belong in the workflow, so a migration can't move on until they pass.</p>
</div></details>

<details class="fm-q"><summary>What breaks when you migrate between different engines?</summary><div>
<p>Data types that don't map cleanly (numeric precision, dates and time zones, booleans), large objects, sequences and identity columns, character sets, and stored procedures and triggers that have to be rewritten. Constraints and triggers are usually held back during the load so they don't fire on replicated data, and enabled before cutover.</p>
</div></details>

<details class="fm-q"><summary>How do you cut over with no downtime?</summary><div>
<p>Let CDC run until lag is close to zero, then pause writes briefly, let the last changes drain, confirm the counts, and switch the application's connection to the target. With a switch that is configuration rather than a deployment, users see at most a short pause. Keep the source unchanged so you can switch back if needed.</p>
</div></details>

<details class="fm-q"><summary>How would you make migrations faster?</summary><div>
<p>Find the real bottleneck first. Benchmark storage IOPS and instance size on both sides, profile the workload, load large tables in parallel and partition the biggest by key range, handle large objects in their own way, and size the replication instance for the full load, then scale it down for the CDC phase.</p>
</div></details>
