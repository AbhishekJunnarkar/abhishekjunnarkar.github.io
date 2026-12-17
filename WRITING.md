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
