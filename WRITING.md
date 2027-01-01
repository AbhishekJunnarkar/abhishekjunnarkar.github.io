# Writing stories

Stories live in `_posts/` as Markdown files. GitHub Pages builds them with
Jekyll on every merge to `master`, so there is nothing to deploy by hand.

## Publish by chat (the usual way)

1. Tell Claude the idea, from your phone or laptop: a few bullet points, a
   voice-note transcript, a talk outline or a draft. Say which series it
   belongs to if you know.
2. Claude writes the story as a new file in `_posts/`, picks the series and
   tags, checks it for anything confidential, and opens a pull request.
3. Open the pull request on GitHub, read the story in the "Files changed"
   tab, and comment on anything you want changed. Claude updates the same
   pull request.
4. Merge it. The story is live at `/stories/<slug>/` about a minute later,
   and it appears in the RSS feed, the sitemap, `llms.txt` and the latest
   stories on the home page.

To cross-post to Medium afterwards, use Medium's "Import a story" with the
story's URL. Medium then points its canonical link back to this site.

## Story file format

File name: `_posts/YYYY-MM-DD-short-slug.md`. The slug becomes the URL.

```markdown
---
title: "Why task decomposition decides agent reliability"
subtitle: "One line that appears under the title"          # optional
series: agentic-systems                                    # see _data/series.yml
tags: ["Agentic AI", "Reliability"]
description: "One or two sentences for search results and link previews."
image: /images/stories/my-cover.jpg                        # optional card image
---

Story text in Markdown. Use ## for section headings.
```

Optional fields:

- `canonical_url` and `medium_url`: set these when the story was first
  published on Medium, so search engines treat Medium as the original.
- `full_text: false` and `read_url`: for a story that shows only its
  opening here, with a button to read the rest on Medium.
- `minutes`: reading time. Without it, the site works it out from the word
  count.
- `published: false`: keeps a file in the repo without showing it.

## Series

Series are defined in `_data/series.yml`. Each one has layers, and each
layer lists story slugs (the file name without the date). The series page
draws these layers as an architecture-style map, foundations at the bottom.
When you add a story, add its slug to the right layer, or it will only
appear in the series' story list.

## Catalogue

`/catalogue/` shows every published story and Field Manual note on subject
shelves. A new story appears by itself on the shelf for its series. To choose
its place, picture or spine label, add its slug to a shelf in
`_data/catalogue.yml`. Only published pages show, so there is nothing to hide.

"Study one subject" at the top shows only the pieces on Python, blockchain
and so on. Subjects are in `_data/subjects.yml`, matched by tag; one appears
with its first published piece. `/catalogue/?subject=python` opens a subject
directly. Pieces with a recording play one after another, also with the
phone locked. Make recordings with `tools/make_audio.py`, which explains its
set-up, and run it with `--check` after editing a recorded piece.

## Bringing in full text from Medium

Most Medium stories are member-only, so only their opening could be copied
from the public pages. To import the full text, download your Medium data
(Settings, then Security and apps, then Download your information) and run:

```
python3 tools/import_medium_export.py ~/Downloads/medium-export.zip --dry-run
python3 tools/import_medium_export.py ~/Downloads/medium-export.zip
```

Check the result with `git diff` before committing. Publishing the full text
here makes member-only stories free to read on this site.

## Before publishing

- Nothing internal: no internal system or forum names, ticket numbers,
  unreleased products, client names or internal metrics that are not
  already public.
- Views are my own. No posts that read as job seeking.

## Preview locally (optional)

```
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000.

## The Architect's Field Manual

The Field Manual at `/field-manual/` is a set of field notes, one per
concept, in two tracks:

- **Architecture and engineering:** Field Manual, Agentic Systems Lab (from
  the IITM Pravartak Agentic AI and Applications programme), Patterns in
  Practice, Builder's Gym and Design Reviews.
- **AI leadership:** AI Leadership Playbook (from the IITM Pravartak Future
  CTAIO programme, plus the agentic course's ethics and governance module).

The index lives in `_data/field_manual.yml`. Every topic has a 2-3 line
`summary`, shown on the hub until the full note exists, so nothing ever
looks empty. Never write "coming soon". ★ (`star: true`) marks topics where
the note pairs the theory with verified work of my own.

### Adding a note from a course module (the usual way)

1. When you finish a module, tell Claude which topic it covers and paste
   your notes, slides or a voice-note summary of what you learned.
2. Claude writes `_field_manual/<slug>.md` in your own words: the concept
   from the module, a diagram, then "Where I used it" (only for ★ topics,
   only with verified facts) or "How I'd approach it", trade-offs and five
   questions. It adds `source:` with the programme name.
3. Claude sets `published: true` on the topic and opens a pull request.
   Merge it and the summary on the hub becomes a link to the full note.

To publish a note:

1. Add `_field_manual/<slug>.md`, where the slug matches the index.
2. Set `published: true` on that topic in `_data/field_manual.yml`.

```markdown
---
title: "Circuit breakers and graceful degradation"
subtitle: "One line under the title"
description: "One or two sentences for cards, search and link previews."
shelf: field-manual        # any shelf slug from _data/field_manual.yml
mode: practice             # practice = real, verified work; approach = not used yet
updated: 2026-12-17
source: "IITM Pravartak Future Chief Technology and AI Officer Programme"  # optional, for course notes
related_stories: [mcp-architecture-decisions]   # optional story slugs
---

## Concept {#concept}
## Diagram {#diagram}            (an inline <figure class="fm-figure"> with an SVG)
## Where I used it {#practice}   (mode: practice)
## How I'd approach it {#approach}  (mode: approach)
## Trade-offs I'd defend {#tradeoffs}
## Questions I'd ask in a design review {#questions}
```

Each question is a `<details class="fm-q"><summary>Question</summary><div><p>Answer</p></div></details>` block, five per note.

Rules: "Where I used it" holds only facts from the profile source of truth.
If there is no real example, the page is `mode: approach` and the section is
"How I'd approach it". No internal system names, ticket numbers, internal
URLs or code.

## The fact layer (_data/profile.yml and _data/evidence.yml)

Career facts that the site, the chat, the MCP server and the agents may use live in `_data/profile.yml`, with their proof in `_data/evidence.yml`. Jekyll publishes them as `/facts.json`.

- This repository is public, so only public facts go in. Private or uncleared facts stay in the private source-of-truth file.
- Each fact has an `id`, `kind`, `text`, `sot` (the source-of-truth section it comes from) and `clearance`: `on-site` (already published here), `cleared-15dec` (internal metric cleared on 15 Dec 2026) or `public-repo` (personal project in a public repo).
- Personal projects start with "Personal project" and are never described as employer work.
- Evidence `level` is `verified-external`, `public-artefact` or `self-reported`. Photos follow the site rules: signers blurred, no ticket numbers or room details.
- To add a fact: add the line to the source-of-truth file first, then add it here with its `sot` section and clearance.

`tools/check_facts.py` runs in GitHub Actions on every push and pull request. It checks the schema and evidence links, and fails if any page contains an internal ticket reference or a term on the private blocklist (`tools/blocked_terms.sha256`, stored as hashes so the names are not published). Run it locally with `python3 tools/check_facts.py`; add a blocked term with `python3 tools/check_facts.py --hash "Term"`.

## MCP endpoint and page-view counter

`/mcp/index.json` is the content index the site's MCP server reads; it rebuilds itself on every push, so new stories and notes need no extra step. The Worker that serves the MCP endpoint and the anonymous page-view counter lives in `worker/`; setup and how the counter works are in `worker/README.md`. `worker_url` in `_config.yml` switches the MCP address and footer counters on.

## Format for the Terraform and source control stories

Every one of these has:

- **Diagrams wherever a picture explains it better:** one for each main idea, as an inline `<figure class="sd-fig">` SVG, plus the pencil sketch.
- **The Listen button**, which the layout adds by itself. Say in words whatever a diagram or table shows, because Listen skips both.
- **Questions that open with +:** the hook questions as `q`/`a` pairs, and one between the main sections as `<details class="fm-q"><summary>Question</summary><div><p>Answer</p></div></details>`. The burning question stays closed until the end.

## Titles, story arc, sketches and video spaces

- **Title formula:** lead with the keyword a reader would search for, then a curious question. `Keyword: Question that makes them need the answer?` Keep the original Medium title as `medium_title:`; the URL comes from the file name, so changing the title never breaks links.
- **Story arc (front matter, rendered by the layout as plain prose; the words Hook, Plot and Climax never appear on the page):**
  - `hook:` make the reader information-hungry. A moment, a surprising number or a tension that raises questions in their mind.
  - `questions:` the questions the hook raises, shown as "Keep reading to find out".
    A question can also open to a short answer when the reader presses **+**. Write it as a pair, `- q: "…"` and `a: "…"`. Listen reads the question and leaves the answer to the story.
  - `burning:` the single most interesting question from the hook. Do not answer it in the plot; keep raising its stakes.
  - `plot:` maximum value in minimum time. It answers the other hook questions and builds up the burning one. Read every line and ask whether it adds value to the reader; cut it if not. Read it aloud to check whether it is boring.
  - `climax:` shown at the END of the story, after the body: the burning question, answered in one memorable line (bold it).
  - The story body is the long plot, so it must not give away the burning answer early.
- **Pencil sketch:** every story shows `_includes/sketches/<slug>.svg` under the header. Add a sketch for each new story, or set `sketch: false`.
- **Video space:** `video: soon` shows a 16:9 "Video explanation, coming soon" player. Replace it with the real video when it exists.
- **Sketch as a video:** a `video:` block with `src`, `poster`, `length`, `label`, `credit` and `transcript` puts a video in the pencil sketch's place (see the Enterprise AI Access story). Keep the MP4 in `assets/video/`, burn the captions in, and use the finished sketch as the poster. If the video tells more than the sketch does, set `caption` too. `first: true` moves it above the hook, straight under the title.

## The Python series

"Python, One Question at a Time" is an ordered series: `ordered: true` in `_data/series.yml` adds previous and next links in the order of its layers, and `quiet: true` keeps the set out of "Latest stories" on the home page. The parcel company in it is invented; never swap in a real one.

Put code in ```` ```python ```` blocks, with its exact output in a ```` ```text ```` block straight after. `python3 tools/check_code.py` runs every story and compares the two (it needs `pytest` installed). Run it after any edit. Explain each block in prose too, because the audio skips code. Between the ideas, put short examples to remember them by: `<div class="st-eg" markdown="1">`, a paragraph that works by ear, and a few lines of code if they help. The box labels itself "Example".

## The Java series

"Java, One Version at a Time" follows the same pattern, from Java 1 to 21, with the same invented parcel company. `python3 tools/check_java.py` runs its code and needs a JDK 21. `java: 8` in the front matter compiles the story for Java 8, so it can't use anything newer by accident. A ```` ```text ```` block that starts with `error:` means that the code above it must fail to compile with that message. Give a record's compact constructor the word `public`, or it won't run in `jshell`.

## Listen button (read aloud)

Every story and Field Manual note gets a **Listen** player automatically: it is part of `_layouts/story.html` and `_layouts/field-note.html`, so new stories need nothing extra. It uses the browser's own speech engine (Web Speech API), so there are no audio files and nothing is sent anywhere.

A page with a recording from `tools/make_audio.py` plays that instead, and highlights each sentence as it is spoken. The timings sit beside the MP3, in `assets/audio/<slug>.json`. **After editing such a page, record it again**: until then, the page goes back to the browser's voice. Readers can still pick a browser voice from the list.

For any other long page, add the player and its script:

```liquid
{% include listen.html id="my-ls" read="#section-to-read" label="Listen to this page" %}
<script src="{{ '/assets/listen.js' | relative_url }}" defer></script>
```

- `read` is a CSS selector for what to read (default: the story article). Headings, paragraphs and list items inside it are read; figures, code, tables, forms and anything with class `ls-skip` are skipped.
- `fresh=true` re-reads the content on each start (for dialogs whose text changes, like the /startup/ plans). `static=true` keeps the player in place instead of docking it at the bottom.
- `index.html` has no front matter, so its About and CV players are written out as plain HTML. The CV player reads the "Read the CV as text" block: **when the resume PDF changes, update that block too**. That block is checked by `tools/check_facts.py`, so internal names stay out.
