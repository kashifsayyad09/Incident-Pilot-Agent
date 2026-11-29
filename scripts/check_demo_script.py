"""Check docs/submission/DEMO_SCRIPT.md fits the under-3-minute limit.

Counts spoken words (text inside double quotes in the Voiceover section; both IF branches
are counted, so the figure is the worst case) at 150 words per minute, and checks the last
timestamp. It cannot know how long your app takes to respond: leave slack for that.
"""

import re
import sys
from pathlib import Path

LIMIT_S = 180
WPM = 150
text = (Path(__file__).resolve().parents[1] / "docs/submission/DEMO_SCRIPT.md").read_text()
vo = text.split("## Voiceover")[1].split("## Do not say")[0]
words = sum(len(q.split()) for q in re.findall(r'"([^"]+)"', vo))
ends = [
    int(m, 10) * 60 + int(s)
    for m, s in re.findall(r"-(\d):(\d\d)\]", vo)
]
speech_s = round(words / WPM * 60)
last = max(ends)
print(f"spoken words (worst case): {words} -> about {speech_s}s of speech at {WPM} wpm")
print(f"last scripted timestamp: {last // 60}:{last % 60:02d} (limit {LIMIT_S // 60}:00)")
ok = last < LIMIT_S and speech_s < last
print("OK" if ok else "TOO LONG")
sys.exit(0 if ok else 1)
