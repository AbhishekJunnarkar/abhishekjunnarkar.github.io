#!/usr/bin/env python3
"""Run the Java in a story and compare it with the output the story shows.

    python3 tools/check_java.py                      # every story in the Java series
    python3 tools/check_java.py _posts/some-story.md

Needs a JDK 21. Blocks marked ```java in one story run in order and share their
names, as they would in jshell. When a ```text block comes straight after, it
must match what the code printed. If that text starts with "error:", the block
must instead fail to compile with that message, and the story carries on
without it.

`java: 8` in the front matter compiles with `--release 8`, which proves that
the story uses nothing newer. 8 is the oldest release that JDK 21 can target.
"""
import concurrent.futures
import os
import pathlib
import re
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
BLOCK = re.compile(r"^```(\w+)\n(.*?)^```$", re.S | re.M)
# What jshell imports by itself, so that the snippets run there unchanged.
IMPORTS = "\n".join(f"import {p}.*;" for p in (
    "java.io", "java.math", "java.net", "java.nio.file", "java.util", "java.util.concurrent",
    "java.util.function", "java.util.prefs", "java.util.regex", "java.util.stream"))
KIND = r"(?:class|interface|enum|record|@interface)\b"
TYPE = re.compile(rf"^(?:@\w+(?:\([^)]*\))?\s+)*(?:(?:public|final|abstract|static|sealed|non-sealed|strictfp)\s+)*{KIND}\s*\w+")
METHOD = re.compile(r"^(?:@\w+(?:\([^)]*\))?\s+)*static\s+[^=;(]+\([^)]*\)[^;{=]*\{")
MARK = "\x01"


def chunks(code):
    """Split a block at blank lines that sit outside every bracket."""
    out, now, depth, quoted = [], [], 0, False
    for line in code.splitlines():
        if not line.strip() and depth == 0 and not quoted:
            out.append("\n".join(now))
            now = []
            continue
        now.append(line)
        if line.count('"""') % 2:
            quoted = not quoted
        elif not quoted:
            bare = re.sub(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])\'|//.*', "", line)
            depth += sum(bare.count(c) for c in "{(") - sum(bare.count(c) for c in "})")
    return [c for c in out + ["\n".join(now)] if c.strip()]


def program(blocks):
    imports, members, body = [], [], []
    for code in blocks:
        for chunk in chunks(code):
            lines = chunk.splitlines()
            imports += [x for x in lines if x.startswith("import ")]
            chunk = "\n".join(x for x in lines if not x.startswith("import ")).strip()
            start = re.sub(r"^(?://.*\n)+", "", chunk)
            if TYPE.match(start):
                members.append(re.sub(rf"^((?:(?:public|final|abstract|sealed|non-sealed)\s+)*{KIND})", r"static \1", start, flags=re.M))
            elif METHOD.match(start):
                members.append(chunk)
            elif chunk:
                body.append(chunk)
        body.append(f'System.out.println("{MARK}");'.replace(MARK, "\\u0001"))
    return "\n".join([IMPORTS, *dict.fromkeys(imports), "@SuppressWarnings(\"all\") public class Story {", *members,
                      "public static void main(String[] args) throws Throwable {", *body, "}}"])


def run(blocks, release):
    env = {k: v for k, v in os.environ.items() if k not in ("JAVA_TOOL_OPTIONS", "_JAVA_OPTIONS")}
    with tempfile.TemporaryDirectory() as d:
        src = pathlib.Path(d, "Story.java")
        src.write_text(program(blocks), encoding="utf-8")
        made = subprocess.run(["javac", "--release", str(release), "-g", "-nowarn", "-Xlint:none", "-encoding", "UTF-8", "-d", d, str(src)],
                              capture_output=True, text=True, env=env)
        if made.returncode:
            return None, re.sub(r"^.*Story\.java:\d+: ", "", made.stderr, flags=re.M)
        ran = subprocess.run(["java", "-cp", d, "Story"], capture_output=True, text=True, env=env, cwd=d, timeout=60)
        return ran.stdout.split(MARK + "\n"), ran.stderr


def check(path):
    text = path.read_text(encoding="utf-8")
    release = int((re.search(r"^java: (\d+)$", text, re.M) or [0, 21])[1])
    found, good, shown, problems = BLOCK.findall(text), [], [], []
    for i, (kind, code) in enumerate(found):
        if kind != "java":
            continue
        after = found[i + 1][1].strip() if i + 1 < len(found) and found[i + 1][0] == "text" else ""
        if after.startswith("error:"):
            out, err = run(good + [code], release)
            if out is not None or after.splitlines()[0] not in err:
                problems.append(f"block {i + 1} should fail with {after!r}, got:\n{err}")
        else:
            good.append(code)
            shown.append((i + 1, after))
    out, err = run(good, release) if good else ([], "")
    if out is None:
        return problems + [f"does not compile:\n{err}"]
    for (n, want), got in zip(shown, out):
        if want != got.strip():
            problems.append(f"block {n} printed:\n{got}--- but the story shows:\n{want}")
    if len(out) != len(good) + 1 and good:
        problems.append(f"stopped early:\n{err}")
    return problems


def main():
    paths = [pathlib.Path(p) for p in sys.argv[1:]] or [
        p for p in sorted((ROOT / "_posts").glob("*.md"))
        if "\nseries: java-one-version-at-a-time\n" in p.read_text(encoding="utf-8")
    ]
    bad = 0
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        for p, problems in zip(paths, pool.map(check, paths)):
            for problem in problems:
                bad += 1
                print(f"{p.name}: {problem}")
    print(f"{len(paths)} stories run, {bad} problems.")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
