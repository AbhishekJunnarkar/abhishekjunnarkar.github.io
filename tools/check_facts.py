#!/usr/bin/env python3
"""Guardrail checks for the public fact layer and site content.

Runs in GitHub Actions on every push and pull request, and locally with:

    python3 tools/check_facts.py

It fails (exit 1) when:
  - _data/profile.yml or _data/evidence.yml break the schema
    (missing fields, duplicate ids, unknown clearance or level)
  - a fact names an evidence id that does not exist
  - a site-relative evidence url points at a file that is not in the repo
  - a personal project does not say it is a personal project
  - any page, story, note or data file contains an internal ticket
    reference or a term on the private blocklist

The blocklist holds internal forum, programme and award names that must not
be published. It is stored as SHA-256 hashes (tools/blocked_terms.sha256) so
the public repo does not itself publish the names it protects. To add a term,
run:  python3 tools/check_facts.py --hash "Term to block"
and append the printed line to that file.

Needs PyYAML.
"""
import argparse
import hashlib
import pathlib
import re
import sys

import yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent
PROFILE = ROOT / "_data" / "profile.yml"
EVIDENCE = ROOT / "_data" / "evidence.yml"
BLOCKLIST = ROOT / "tools" / "blocked_terms.sha256"

CLEARANCES = {"on-site", "cleared-15dec", "cleared-22dec", "cleared-31dec", "public-repo"}
LEVELS = {"verified-external", "public-artefact", "self-reported"}
FACT_FIELDS = ("id", "kind", "text", "sot", "clearance")
EVIDENCE_FIELDS = ("id", "level", "type", "title", "url")
ID_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
TICKET_RE = re.compile(r"\bCORE\s*#?\s*\d+", re.IGNORECASE)
WORD_RE = re.compile(r"[A-Za-z0-9][A-Za-z0-9+&'.-]*[A-Za-z0-9]|[A-Za-z0-9]")

# Content that is published (or feeds published pages).
SCAN_GLOBS = (
    "index.html",
    "llms.txt",
    "_data/*.yml",
    "_posts/*.md",
    "_field_manual/*.md",
    "_includes/*.html",
    "_layouts/*.html",
    "speaking/**/*.html",
    "stories/**/*.html",
    "stories/**/*.md",
    "field-manual/**/*.html",
    "field-manual/**/*.md",
    "resume/**/*.html",
)


def term_hash(term):
    return hashlib.sha256(" ".join(term.split()).encode("utf-8")).hexdigest()


def load_blocklist():
    entries = []
    if not BLOCKLIST.exists():
        return entries
    for line in BLOCKLIST.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        n, digest = line.split()
        entries.append((int(n), digest))
    return entries


def check_schema(errors):
    profile = yaml.safe_load(PROFILE.read_text(encoding="utf-8")) or {}
    evidence = yaml.safe_load(EVIDENCE.read_text(encoding="utf-8")) or {}

    ev_ids = set()
    for i, ev in enumerate(evidence.get("evidence") or []):
        where = f"evidence.yml entry {i + 1}"
        for field in EVIDENCE_FIELDS:
            if not ev.get(field):
                errors.append(f"{where}: missing '{field}'")
        eid = str(ev.get("id", ""))
        if eid and not ID_RE.match(eid):
            errors.append(f"{where}: id '{eid}' is not a lower-case slug")
        if eid in ev_ids:
            errors.append(f"{where}: duplicate id '{eid}'")
        ev_ids.add(eid)
        if ev.get("level") not in LEVELS:
            errors.append(f"{where}: level must be one of {sorted(LEVELS)}")
        url = str(ev.get("url", ""))
        if url.startswith("/"):
            target = url.strip("/")
            path = ROOT / target
            if not (path.exists() or (path / "index.html").exists()
                    or (path / "index.md").exists() or _collection_page(target)):
                errors.append(f"{where}: url {url} has no matching file in the repo")
        elif url and not url.startswith("https://"):
            errors.append(f"{where}: url must start with / or https://")

    fact_ids = set()
    for i, fact in enumerate(profile.get("facts") or []):
        where = f"profile.yml fact {i + 1} ({fact.get('id', '?')})"
        for field in FACT_FIELDS:
            if not fact.get(field):
                errors.append(f"{where}: missing '{field}'")
        fid = str(fact.get("id", ""))
        if fid and not ID_RE.match(fid):
            errors.append(f"{where}: id is not a lower-case slug")
        if fid in fact_ids:
            errors.append(f"{where}: duplicate id")
        fact_ids.add(fid)
        if fact.get("clearance") not in CLEARANCES:
            errors.append(f"{where}: clearance must be one of {sorted(CLEARANCES)}")
        for ref in fact.get("evidence") or []:
            if ref not in ev_ids:
                errors.append(f"{where}: evidence '{ref}' is not in evidence.yml")
        if fact.get("kind") == "personal-project" and \
                not str(fact.get("text", "")).lower().startswith("personal project"):
            errors.append(f"{where}: personal projects must start 'Personal project'")
    return len(fact_ids), len(ev_ids)


def _collection_page(target):
    """/field-manual/<slug>/ is generated from _field_manual/<slug>.md."""
    m = re.match(r"^field-manual/([a-z0-9-]+)$", target)
    return bool(m) and (ROOT / "_field_manual" / f"{m.group(1)}.md").exists()


def check_content(errors):
    blocked = load_blocklist()
    sizes = sorted({n for n, _ in blocked})
    digests = {d for _, d in blocked}
    files = sorted({p for g in SCAN_GLOBS for p in ROOT.glob(g) if p.is_file()})
    for path in files:
        rel = path.relative_to(ROOT)
        for lineno, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            if TICKET_RE.search(line):
                errors.append(f"{rel}:{lineno}: internal ticket reference")
            if not digests:
                continue
            words = WORD_RE.findall(re.sub(r"<[^>]+>", " ", line))
            for n in sizes:
                for k in range(len(words) - n + 1):
                    gram = " ".join(words[k:k + n])
                    if term_hash(gram) in digests:
                        errors.append(f"{rel}:{lineno}: blocked internal term '{gram}'")
    return len(files)


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--hash", metavar="TERM", help="print a blocklist line for TERM and exit")
    args = parser.parse_args()
    if args.hash:
        print(len(args.hash.split()), term_hash(args.hash))
        return 0

    errors = []
    n_facts, n_ev = check_schema(errors)
    n_files = check_content(errors)
    if errors:
        print(f"{len(errors)} problem(s):")
        for e in errors:
            print("  -", e)
        return 1
    print(f"OK: {n_facts} facts, {n_ev} evidence items, {n_files} files scanned.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
