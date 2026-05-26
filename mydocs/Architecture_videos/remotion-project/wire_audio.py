"""
Wire <Audio> into Scene1–Scene11.
Injects after the opening <SceneBase ...> tag in each file.
"""
import re, os

BASE = r"C:\00_AI_Architect\19_AI_Product Engineering\Batch_2.0\PROJECT-6-AutoRAG-Architect\mydocs\Architecture_videos\remotion-project\src\components"

AUDIO_FILES = {
    1:  "scene1-vision.wav",
    2:  "scene2-platform.wav",
    3:  "scene3-ingestion.wav",
    4:  "scene4-retrieval.wav",
    5:  "scene5-evaluation.wav",
    6:  "scene6-loop.wav",
    7:  "scene7-deployment.wav",
    8:  "scene8-security.wav",
    9:  "scene9-observability.wav",
    10: "scene10-product.wav",
    11: "scene11-final.wav",
}

for n, wav in AUDIO_FILES.items():
    path = os.path.join(BASE, f"Scene{n}.tsx")
    with open(path, encoding="utf-8") as f:
        src = f.read()

    # 1. Add Audio + staticFile to the remotion import
    src = re.sub(
        r'(import\s*\{)([^}]*)(from\s*"remotion")',
        lambda m: (
            m.group(1) +
            (m.group(2) if "Audio" in m.group(2) else m.group(2).rstrip() + ", Audio, staticFile ") +
            m.group(3)
        ),
        src, count=1
    )

    # 2. Insert <Audio> tag right after the first <SceneBase ...> opening tag
    audio_tag = f'\n      {{/* Scene {n} voiceover */}}\n      <Audio src={{staticFile("audio/{wav}")}} startFrom={{0}} volume={{1}} />\n'
    src = re.sub(
        r'(<SceneBase[^>]*>)',
        r'\1' + audio_tag,
        src, count=1
    )

    with open(path, "w", encoding="utf-8") as f:
        f.write(src)

    print(f"  OK  Scene{n}.tsx -> {wav}")

print("\nDone.")
