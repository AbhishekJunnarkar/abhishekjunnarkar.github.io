#!/usr/bin/env python3
"""Run the Python in a story and compare it with the output the story shows.

    python3 tools/check_code.py                      # every story in the Python series
    python3 tools/check_code.py _posts/some-story.md

Blocks marked ```python in one story run in order and share their names. When
a ```text block comes straight after, it must match what the code printed.
"""
import contextlib
import io
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
BLOCK = re.compile(r"^```(\w+)\n(.*?)^```$", re.S | re.M)


def check(path):
    problems, blocks = [], BLOCK.findall(path.read_text(encoding="utf-8"))
    names = {"__name__": "story"}
    for i, (kind, code) in enumerate(blocks):
        if kind != "python":
            continue
        out = io.StringIO()
        try:
            with contextlib.redirect_stdout(out):
                exec(compile(code, f"{path.name} block {i + 1}", "exec"), names)
        except Exception as e:
            problems.append(f"block {i + 1}: {type(e).__name__}: {e}")
            continue
        shown = blocks[i + 1][1] if i + 1 < len(blocks) and blocks[i + 1][0] == "text" else ""
        if out.getvalue().strip() != shown.strip():
            problems.append(f"block {i + 1} printed:\n{out.getvalue()}--- but the story shows:\n{shown}")
    return problems


def main():
    paths = [pathlib.Path(p) for p in sys.argv[1:]] or [
        p for p in sorted((ROOT / "_posts").glob("*.md"))
        if "\nseries: python-one-question-at-a-time\n" in p.read_text(encoding="utf-8")
    ]
    bad = 0
    for p in paths:
        for problem in check(p):
            bad += 1
            print(f"{p.name}: {problem}")
    print(f"{len(paths)} stories run, {bad} problems.")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
