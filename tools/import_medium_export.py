#!/usr/bin/env python3
"""Fill imported stories with their full text from a Medium export.

Medium only shows the opening of member-only stories to the public, so the
first import holds excerpts. To bring in the full text:

  1. On Medium: Settings > Security and apps > Download your information.
     Medium emails a zip. Its posts/ folder has one HTML file per story.
  2. Run:  python3 tools/import_medium_export.py path/to/medium-export.zip
  3. Review the changes with git diff, then commit.

The script matches each exported story to a file in _posts/ by the Medium
story id at the end of its medium_url. It replaces the body with the full
story, sets full_text: true and drops read_url. Drafts (draft_*.html) are
skipped, and so are stories that are not on the site yet. Use --dry-run to
see what would change.

Standard library only.
"""
import argparse
import glob
import html
import io
import os
import re
import sys
import zipfile
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POSTS = os.path.join(ROOT, "_posts")

KEEP = {"p", "h1", "h2", "h3", "h4", "blockquote", "pre", "code", "ul", "ol", "li",
        "strong", "b", "em", "i", "a", "img", "figure", "figcaption", "br", "hr"}
VOID = {"img", "br", "hr"}


class BodyCleaner(HTMLParser):
    """Keep the story body as simple HTML: drop Medium's classes, ids and wrappers."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.in_body = 0
        self.depth = 0
        self.skipped_title = False
        self.skip_until = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "section" and a.get("data-field") == "body":
            self.in_body = 1
            return
        if not self.in_body:
            return
        if tag == "section":
            self.in_body += 1
        # Medium repeats the title (h3) and subtitle (h4) at the top of the body
        cls = a.get("class") or ""
        if tag in ("h3", "h4") and ("graf--title" in cls or "graf--subtitle" in cls):
            self.skip_until = tag
            return
        if self.skip_until:
            return
        if tag not in KEEP:
            return
        keep = {}
        if tag == "a" and a.get("href"):
            keep["href"] = a["href"]
        if tag == "img" and a.get("src"):
            keep["src"] = a["src"]
            keep["alt"] = a.get("alt", "")
            keep["loading"] = "lazy"
        if tag == "h3":
            tag = "h2"
        elif tag == "h4":
            tag = "h3"
        attr = "".join(f' {k}="{html.escape(v, quote=True)}"' for k, v in keep.items())
        self.out.append(f"<{tag}{attr}>")

    def handle_endtag(self, tag):
        if not self.in_body:
            return
        if tag == "section":
            self.in_body -= 1
            return
        if self.skip_until:
            if tag == self.skip_until:
                self.skip_until = None
            return
        if tag in KEEP and tag not in VOID:
            tag = {"h3": "h2", "h4": "h3"}.get(tag, tag)
            self.out.append(f"</{tag}>")
            if tag in ("p", "h2", "h3", "blockquote", "pre", "figure", "ul", "ol"):
                self.out.append("\n")

    def handle_data(self, data):
        if self.in_body and not self.skip_until:
            self.out.append(html.escape(data, quote=False))


def story_id(text):
    m = re.search(r'href="https://medium\.com/[^"]*?-([0-9a-f]{10,12})"[^>]*class="p-canonical"', text)
    if not m:
        m = re.search(r'class="p-canonical"[^>]*href="https://medium\.com/[^"]*?-([0-9a-f]{10,12})"', text)
    return m.group(1) if m else None


def read_export(path):
    if zipfile.is_zipfile(path):
        z = zipfile.ZipFile(path)
        for n in z.namelist():
            if n.startswith("posts/") and n.endswith(".html") and not os.path.basename(n).startswith("draft_"):
                yield n, z.read(n).decode("utf-8", "replace")
    else:
        for n in glob.glob(os.path.join(path, "**", "*.html"), recursive=True):
            if not os.path.basename(n).startswith("draft_"):
                with open(n, encoding="utf-8") as f:
                    yield n, f.read()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("export", help="Medium export .zip or its unzipped folder")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    by_id = {}
    for p in glob.glob(os.path.join(POSTS, "*.md")):
        with open(p, encoding="utf-8") as f:
            m = re.search(r"^medium_url: .*-([0-9a-f]{10,12})\s*$", f.read(), re.M)
        if m:
            by_id[m.group(1)] = p

    updated, unmatched = 0, []
    for name, text in read_export(args.export):
        sid = story_id(text)
        post = by_id.get(sid)
        if not post:
            unmatched.append(os.path.basename(name))
            continue
        cleaner = BodyCleaner()
        cleaner.feed(text)
        body = "".join(cleaner.out).strip()
        body = re.sub(r"<p>\s*</p>", "", body)
        with open(post, encoding="utf-8") as f:
            src = f.read()
        fm_end = src.index("\n---\n", 4)
        fm = src[:fm_end]
        fm = re.sub(r"^full_text: .*$", "full_text: true", fm, flags=re.M)
        fm = re.sub(r"^read_url: .*\n?", "", fm, flags=re.M)
        out = fm.rstrip("\n") + "\n---\n\n" + body + "\n"
        print(("would update " if args.dry_run else "updated ") + os.path.relpath(post, ROOT))
        if not args.dry_run:
            with open(post, "w", encoding="utf-8") as f:
                f.write(out)
        updated += 1

    print(f"\n{updated} stories {'would be ' if args.dry_run else ''}updated.")
    if unmatched:
        print(f"{len(unmatched)} exported stories are not on the site yet (add them as new posts if wanted):")
        for n in sorted(unmatched):
            print("  " + n)


if __name__ == "__main__":
    sys.exit(main())
