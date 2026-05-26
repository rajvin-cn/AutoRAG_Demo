import json

path = r'C:\00_AI_Architect\19_AI_Product Engineering\Batch_2.0\PROJECT-6-AutoRAG-Architect\mydocs\Architecture_videos\remotion-project\data\voiceover-cues.json'
with open(path) as f:
    data = json.load(f)

start = data['scenes'][-1]['endFrame']  # 23340
end = start + 750  # 25s * 30fps

scene12 = {
    "id": "scene12",
    "name": "Outro — Coming Next",
    "timecode": "12:58-13:23",
    "startFrame": start,
    "endFrame": end,
    "cues": [
        {
            "id": "s12_c1",
            "type": "dialogue",
            "startSec": 0,
            "endSec": 10,
            "frameStart": 0,
            "frameEnd": 300,
            "text": "In the next presentation, we will focus on the product features and platform experience of AutoRAG Architect."
        },
        {
            "id": "s12_c2",
            "type": "dialogue",
            "startSec": 10,
            "endSec": 19,
            "frameStart": 300,
            "frameEnd": 570,
            "text": "We will demonstrate the key workflows, enterprise capabilities, governance systems, and real-time operational dashboards."
        },
        {
            "id": "s12_c3",
            "type": "dialogue",
            "startSec": 19,
            "endSec": 25,
            "frameStart": 570,
            "frameEnd": 750,
            "text": "The session will showcase how the platform enables scalable, trusted, and production-ready enterprise AI deployment."
        }
    ]
}

data['scenes'].append(scene12)
data['metadata']['totalFrames'] = end

mins = end // (30 * 60)
secs = (end // 30) % 60
data['metadata']['totalDuration'] = f"{mins}:{secs:02d}"

with open(path, 'w') as f:
    json.dump(data, f, indent=2)

print(f"scene12 added: frames {start}-{end} (25s)")
print(f"Total frames: {end} ({mins}:{secs:02d})")
