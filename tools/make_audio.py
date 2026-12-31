#!/usr/bin/env python3
"""Make the MP3s behind "Listen" on the catalogue's subject view.

Reads built pages, takes the same text the Listen button reads (no code,
tables or figures) and speaks it with Kokoro, an open model (Apache 2.0) that
runs on this machine. Nothing is sent anywhere and nothing is billed.

    pip install kokoro-onnx soundfile beautifulsoup4 pyyaml     # plus ffmpeg
    # kokoro-v1.0.int8.onnx and voices-v1.0.bin come from
    # https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
    bundle exec jekyll build
    python3 tools/make_audio.py --site _site --models ~/kokoro slug [slug ...]
    python3 tools/make_audio.py --site _site --check      # which MP3s are out of date

Writes assets/audio/<slug>.mp3 and records length, size and a text hash in
_data/audio.yml. A piece whose text hasn't changed is skipped. It also writes
assets/audio/<slug>.json, which lets the story page highlight each sentence as
it is spoken: one list per paragraph, of [start in seconds, last character].
"""
import argparse
import hashlib
import json
import pathlib
import re
import subprocess
import sys
import tempfile

import yaml
from bs4 import BeautifulSoup

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "_data" / "audio.yml"
OUT = ROOT / "assets" / "audio"
VOICE = "bf_emma"
PARTS = (
    ".st-head h1, .st-head .st-sub, .st-arc .st-beat, .st-curious li, "
    ".st-prose p, .st-prose h2, .st-prose h3, .st-prose h4, .st-prose li, "
    ".st-prose summary, .st-prose blockquote, .st-climax h2, .st-climax p"
)
SKIP = (
    "form, figure, pre, table, svg, nav, .sk-fig, .vs, .ls, .ls-skip, "
    '.st-tags, .st-meta, .fm-toc, .fm-crumbs, .sd-toc, script, style, [aria-hidden="true"]'
)
SAY = [("→", " to "), ("&", " and "), ("≈", "about "), ("~", "about "), ("…", "."), ("_", " ")]
# Code words that a voice would stumble over, as (pattern, spoken form).
CODE_WORDS = [
    (r"(\w) ?= ?(\w)", r"\1 equals \2"), (r"(\w)\.(\w+)\(([^()]*)\)", r"\1 dot \2 \3"), (r"(\w)\(\)", r"\1"),
    (r"\bdeque(s?)\b", r"deck\1"), (r"\basyncio\b", "async I O"), (r"\bAsyncio\b", "Async I O"), (r"\bpytest\b", "pie test"),
    (r"\bmypy\b", "my pie"), (r"\bJSON\b", "Jason"), (r"\bheapq\b", "heap queue"), (r"\bn log n\b", "N log N"),
    (r"\border n\b", "order N"),
]
# The same for pages whose slug starts with "java-". Kept apart so that the
# recordings of other pages don't count as out of date.
JAVA_WORDS = [
    (r"-XX:\+HeapDumpOnOutOfMemoryError", "the option heap dump on out of memory error"), (r"--?(add-opens|ea)\b", r"\1"),
    (r"\bea\b", "E A"), (r"\? (extends|super)", r"question mark \1"), (r"(\w)<>\((\w+)\.(\w+)\(\)\)", r"\1 of \2 dot \3"),
    (r"(\w)<(\w+)>", r"\1 of \2"), (r"@(\w)", r"at \1"), (r"\bT\(\)", "T"), (r"(\w)\((var \w+)\)", r"\1, \2"), (r"\+\+", " plus plus"),
    (r"\b([A-Za-z]\w+)\.(?=[A-Za-z])", r"\1 dot "), (r"\bjavax\b", "java X"), (r"\bNIO\b", "N I O"), (r"\bJAX(B|-WS)\b", r"Jax \1"),
    (r"\bj(deps|link|shell|webserver)\b", r"J \1"), (r"\bJShell\b", "J Shell"), (r"\bjdeprscan\b", "J depr scan"), (r"([a-z])([A-Z])", r"\1 \2"),
]
HEADER = "# Written by tools/make_audio.py. secs = length, hash = text it was made from.\n"


def page_for(site, slug):
    for folder in ("stories", "field-manual"):
        page = site / folder / slug / "index.html"
        if page.exists():
            return page
    sys.exit(f"No built page for {slug} in {site}")


def spoken(text, java):
    text = re.sub(r"(\d)…(\d)", r"\1 to \2", text)
    for pattern, words in (JAVA_WORDS if java else []) + CODE_WORDS:
        text = re.sub(pattern, words, text)
    for a, b in SAY:
        text = text.replace(a, b)
    text = re.sub(r"[\U0001F000-\U0001FFFF\u2600-\u27BF\uFE0F]", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    if re.search(r"\w", text) and not re.search(r"[.!?:;][\"'”’)]*$", text):
        text += "."
    return text


def sentences(text):
    """Where each spoken stretch ends. Very short sentences join the next one."""
    ends, start = [], 0
    for m in re.finditer(r"[.!?…][\"'”’)]*\s+(?=[^a-z\s])", text):
        if m.end() - start >= 40 and len(text) - m.end() >= 25:
            ends.append(m.end())
            start = m.end()
    return ends + [len(text)]


def paragraphs(page):
    soup = BeautifulSoup(page.read_text(encoding="utf-8"), "html.parser")
    for el in soup.select(SKIP):
        el.decompose()
    out, seen = [], []
    for el in soup.select(PARTS):
        if any(parent is s for parent in el.parents for s in seen):
            continue
        seen.append(el)
        for br in el.find_all("br"):
            br.replace_with(" ")
        text = re.sub(r"\s+", " ", el.get_text()).strip()
        if len(text) < 2 or "friend link" in text.lower():
            continue
        java, start, bits = page.parent.name.startswith("java-"), 0, []
        whole = spoken(text, java)
        if not re.search(r"\w", whole):
            continue
        for end in sentences(text):
            bits.append((spoken(text[start:end], java), end))
            start = end
        if "st-eg" in (el.parent.get("class") or []) and el.find_previous_sibling() is None:
            whole = "Example. " + whole  # the box says so on the page
            bits[0] = ("An example. " + bits[0][0], bits[0][1])
        out.append((el.name in ("h1", "h2", "h3", "h4", "summary"), whole, bits))
    return out


def digest(parts):
    return hashlib.sha256("\n".join(p[1] for p in parts).encode()).hexdigest()[:12]


def speak(kokoro, parts, target, title):
    import numpy as np
    import soundfile as sf

    pieces, rate, cues, at = [], 24000, [], 0

    def add(audio):
        nonlocal at
        pieces.append(audio)
        at += len(audio)

    for heading, _, bits in parts:
        if heading:
            add(np.zeros(int(rate * 0.35), dtype=np.float32))
        cues.append([])
        for i, (text, end) in enumerate(bits):
            if i:
                add(np.zeros(int(rate * 0.25), dtype=np.float32))
            cues[-1].append([round(at / rate, 2), end])
            audio, rate = kokoro.create(text, voice=VOICE, speed=1.0, lang="en-gb")
            add(audio)
        add(np.zeros(int(rate * (0.55 if heading else 0.4)), dtype=np.float32))
    whole = np.concatenate(pieces)
    with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
        sf.write(wav.name, whole, rate)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", wav.name, "-ac", "1", "-b:a", "40k",
             "-metadata", f"title={title}", "-metadata", "artist=Abhishek Junnarkar", str(target)],
            check=True,
        )
    target.with_suffix(".json").write_text(json.dumps(cues, separators=(",", ":")))
    return round(len(whole) / rate)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slugs", nargs="*")
    ap.add_argument("--site", type=pathlib.Path, required=True)
    ap.add_argument("--models", type=pathlib.Path)
    ap.add_argument("--threads", type=int, default=0,
                    help="processor threads to use; four runs with --threads 1 beat one run with four")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--text", action="store_true", help="print what would be read, and stop")
    args = ap.parse_args()
    data = (yaml.safe_load(DATA.read_text()) if DATA.exists() else None) or {}

    if args.check:
        stale = [s for s in data if digest(paragraphs(page_for(args.site, s))) != data[s]["hash"]]
        print("Out of date: " + ", ".join(stale) if stale else f"All {len(data)} recordings match their pages.")
        sys.exit(1 if stale else 0)

    kokoro = None
    for slug in args.slugs:
        parts = paragraphs(page_for(args.site, slug))
        if args.text:
            print(f"== {slug}", *(p[1] for p in parts), sep="\n")
            continue
        mark, target = digest(parts), OUT / f"{slug}.mp3"
        if target.exists() and data.get(slug, {}).get("cues") and data.get(slug, {}).get("hash") == mark:
            print(f"{slug}: unchanged")
            continue
        if kokoro is None:
            import onnxruntime
            from kokoro_onnx import Kokoro

            options = onnxruntime.SessionOptions()
            options.intra_op_num_threads = args.threads
            session = onnxruntime.InferenceSession(
                str(args.models / "kokoro-v1.0.int8.onnx"), options, providers=["CPUExecutionProvider"])
            kokoro = Kokoro.from_session(session, str(args.models / "voices-v1.0.bin"))
        OUT.mkdir(parents=True, exist_ok=True)
        secs = speak(kokoro, parts, target, parts[0][1])
        data = (yaml.safe_load(DATA.read_text()) if DATA.exists() else None) or {}  # another run may have written
        data[slug] = {"secs": secs, "bytes": target.stat().st_size, "hash": mark, "cues": True}
        DATA.write_text(HEADER + yaml.safe_dump(data, sort_keys=True))
        print(f"{slug}: {secs // 60} min {secs % 60} s", flush=True)


if __name__ == "__main__":
    main()
