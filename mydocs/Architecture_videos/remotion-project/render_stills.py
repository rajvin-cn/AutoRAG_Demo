"""Render one still frame from the middle of each scene for visual review."""
import json, subprocess, os

DATA = r"C:\00_AI_Architect\19_AI_Product Engineering\Batch_2.0\PROJECT-6-AutoRAG-Architect\mydocs\Architecture_videos\remotion-project\data\voiceover-cues.json"
OUT  = r"C:\00_AI_Architect\19_AI_Product Engineering\Batch_2.0\PROJECT-6-AutoRAG-Architect\mydocs\Architecture_videos\remotion-project\public\images\review"
ROOT = r"C:\00_AI_Architect\19_AI_Product Engineering\Batch_2.0\PROJECT-6-AutoRAG-Architect\mydocs\Architecture_videos\remotion-project"

os.makedirs(OUT, exist_ok=True)

with open(DATA) as f:
    data = json.load(f)

for scene in data["scenes"]:
    sid   = scene["id"]
    num   = sid.replace("scene", "")
    start = scene["startFrame"]
    end   = scene["endFrame"]
    frame = start + (end - start) // 2   # midpoint

    out_file = os.path.join(OUT, f"{sid}.png")
    cmd = [
        "npx", "remotion", "still",
        "AutoRAGArchitect",
        out_file,
        f"--frame={frame}",
        "--log=error",
    ]
    print(f"  Rendering {sid} (frame {frame})...", end=" ", flush=True)
    result = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if result.returncode == 0:
        print("OK")
    else:
        print(f"ERR\n{result.stderr[-300:]}")

print(f"\nStills saved to:\n  {OUT}")
