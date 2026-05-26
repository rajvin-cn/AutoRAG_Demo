"""
Process all scene WAVs:
  - EBU R128 loudness normalisation (target -16 LUFS, peaks at -1.5 dBTP)
  - Subtle bass boost (+4 dB shelf at 120 Hz)
  - Output as 48 kHz / 16-bit WAV to public/audio/
"""
import subprocess, os

SRC = r"C:\00_AI_Architect\19_AI_Product Engineering\Batch_2.0\PROJECT-6-AutoRAG-Architect\mydocs\Architecture_videos\voiceover-scenes"
DST = r"C:\00_AI_Architect\19_AI_Product Engineering\Batch_2.0\PROJECT-6-AutoRAG-Architect\mydocs\Architecture_videos\remotion-project\public\audio"

# source file → destination filename
MAPPING = {
    "Scene00.wav": "scene0-intro.wav",
    "Scene01.wav": "scene1-vision.wav",
    "Scene02.wav": "scene2-platform.wav",
    "Scene03.wav": "scene3-ingestion.wav",
    "Scene04.wav": "scene4-retrieval.wav",
    "Scene05.wav": "scene5-evaluation.wav",
    "Scene06.wav": "scene6-loop.wav",
    "Scene07.wav": "scene7-deployment.wav",
    "Scene08.wav": "scene8-security.wav",
    "Scene09.wav": "scene9-observability.wav",
    "Scene10.wav": "scene10-product.wav",
    "Scene11.wav": "scene11-final.wav",
    "Scene12.wav": "scene12-outro.wav",
}

# ffmpeg audio filter:
# loudnorm = EBU R128 normalisation to -16 LUFS, true peak -1.5 dBTP
# bass     = +4 dB boost at 120 Hz (warm voice, not boomy)
FILTER = "bass=g=4:f=120:w=0.4,loudnorm=I=-16:TP=-1.5:LRA=11"

for src_name, dst_name in MAPPING.items():
    src = os.path.join(SRC, src_name)
    dst = os.path.join(DST, dst_name)
    if not os.path.exists(src):
        print(f"  SKIP (not found): {src_name}")
        continue
    cmd = [
        "ffmpeg", "-y", "-i", src,
        "-af", FILTER,
        "-ar", "48000",
        "-sample_fmt", "s16",
        dst
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode == 0:
        print(f"  OK  {src_name} -> {dst_name}")
    else:
        print(f"  ERR {src_name}: {result.stderr[-200:]}")

print("\nDone.")
