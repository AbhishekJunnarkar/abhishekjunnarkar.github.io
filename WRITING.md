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

## MCP endpoint and page-view counter

`/mcp/index.json` is the content index the site's MCP server reads; it rebuilds itself on every push, so new stories and notes need no extra step. The Worker that serves the MCP endpoint and the anonymous page-view counter lives in `worker/`; setup and how the counter works are in `worker/README.md`. `worker_url` in `_config.yml` switches the MCP address and footer counters on.
