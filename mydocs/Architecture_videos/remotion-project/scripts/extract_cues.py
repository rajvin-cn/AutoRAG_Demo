"""Extract the JSON voiceover cue map from the pandoc plain-text dump.

Input : ../voiceover-raw.txt  (pandoc plain export of the FULL VOICEOVER CUE MAP docx)
Output: ../data/voiceover-cues.json
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE.parent.parent / "voiceover-raw.txt"
DST = HERE.parent / "data" / "voiceover-cues.json"


def main() -> None:
    raw = SRC.read_text(encoding="utf-8")
    # The source docx is truncated mid-JSON (no closing fence). Find the open
    # brace after the ```json marker and walk until we've consumed the "scenes"
    # array + "music" array; ignore the trailing partial "visualCueLibrary".
    start = raw.find("```json")
    if start < 0:
        sys.exit("No ```json marker found.")
    body = raw[start + len("```json"):]
    # Join everything onto a single line — pandoc plain hard-wraps strings
    # mid-content, which inserts raw newlines into JSON string values.
    body = " ".join(line.strip() for line in body.splitlines() if line.strip())
    # Drop anything from "visualCueLibrary" onward (it's truncated and we don't
    # need it for narration). Also drop the preceding comma to keep JSON valid.
    cut = body.find('"visualCueLibrary"')
    if cut > 0:
        # back up to the preceding comma
        comma = body.rfind(",", 0, cut)
        body = body[: comma if comma > 0 else cut]
        # close the top-level object
        body = body.rstrip().rstrip(",") + "\n}"
    try:
        data = json.loads(body)
    except json.JSONDecodeError as e:
        debug_path = DST.parent / "_debug_cues.txt"
        debug_path.parent.mkdir(parents=True, exist_ok=True)
        debug_path.write_text(body, encoding="utf-8")
        sys.exit(f"JSON parse failed: {e}\nWrote partial body to {debug_path}")

    DST.parent.mkdir(parents=True, exist_ok=True)
    DST.write_text(json.dumps(data, indent=2), encoding="utf-8")
    n_scenes = len(data.get("scenes", []))
    n_cues = sum(len(s.get("cues", [])) for s in data.get("scenes", []))
    print(f"OK: wrote {DST} ({n_scenes} scenes, {n_cues} cues)")


if __name__ == "__main__":
    main()
