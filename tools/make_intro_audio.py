#!/usr/bin/env python3
"""Make the recording behind "Meet Abhishek" on the home page.

Reads the paragraphs of #intro-text in index.html, speaks them with the same
free model as make_audio.py (see its notes for the downloads), writes
assets/audio/introduction.mp3 and .json, and updates the player's length and
version in index.html. Run it again whenever the introduction's words change.

    python3 tools/make_intro_audio.py --models ~/kokoro
"""
import argparse
import hashlib
import pathlib
import re

from bs4 import BeautifulSoup

import make_audio

VOICE, SPEED = "bm_george", 0.97
# How to say what the model gets wrong, in its own phonetic spelling.
SAY = {"Abhishek Junnarkar": "ˈʌbɪʃˌɛk dʒˈʊnəkˌɑː", "J.P. Morgan": "dʒˌeɪpˈiː mˈɔːɡən",
       "AWS": "ˌeɪdˌʌbəljuːˈɛs", "EKS": "ˌiːkˌeɪˈɛs", "ECS": "ˌiːsˌiːˈɛs"}
PAGE = make_audio.ROOT / "index.html"

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("--models", type=pathlib.Path, required=True)
args = ap.parse_args()

from kokoro_onnx import Kokoro  # noqa: E402  (slow to load)

model = Kokoro(str(next(args.models.glob("kokoro-v1.0*.onnx"))), str(args.models / "voices-v1.0.bin"))


class Voice:
    """make_audio.speak() with this page's voice and pace."""

    def create(self, text, **_):
        pieces = re.split("(" + "|".join(map(re.escape, SAY)) + ")", text)
        sounds = ""
        for piece in pieces:
            heard = SAY.get(piece) or (model.tokenizer.phonemize(piece, "en-gb") if re.search(r"\w", piece) else piece.strip())
            sounds += ("" if re.match(r"[.,!?]", piece) else " ") + heard
        return model.create(sounds.strip(), voice=VOICE, speed=SPEED, is_phonemes=True)


html = PAGE.read_text(encoding="utf-8")
parts = []
for p in BeautifulSoup(html, "html.parser").select("#intro-text p"):
    text = re.sub(r"\s+", " ", p.get_text()).strip()
    start, bits = 0, []
    for end in make_audio.sentences(text.replace("J.P. ", "J-P- ")):  # not the end of a sentence
        bits.append((make_audio.spoken(text[start:end], False), end))
        start = end
    parts.append((False, text, bits))

target = make_audio.OUT / "introduction.mp3"
secs = make_audio.speak(Voice(), parts, target, "Meet Abhishek")
mark = hashlib.sha256(target.read_bytes()).hexdigest()[:12]
html = re.sub(r"(introduction\.(?:mp3|json)\?v=)\w+", rf"\g<1>{mark}", html)
html = re.sub(r'(data-cues="[^"]*introduction[^"]*" data-secs=")\w+', rf"\g<1>{secs}", html)
PAGE.write_text(html, encoding="utf-8")
print(f"{secs // 60} min {secs % 60} s, {sum(len(p[1].split()) for p in parts)} words")
