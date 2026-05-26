import json

path = r'C:\00_AI_Architect\19_AI_Product Engineering\Batch_2.0\PROJECT-6-AutoRAG-Architect\mydocs\Architecture_videos\remotion-project\data\voiceover-cues.json'
with open(path) as f:
    data = json.load(f)

SHIFT = -210  # 1500 -> 1290 frames (43 sec)

# Fix scene0 endFrame
data['scenes'][0]['endFrame'] = 1290

# Shift all scenes from scene1 onward
for scene in data['scenes'][1:]:
    scene['startFrame'] += SHIFT
    scene['endFrame'] += SHIFT

# Update metadata
data['metadata']['totalFrames'] = 30900 + SHIFT  # 30690

with open(path, 'w') as f:
    json.dump(data, f, indent=2)

print('Done.')
print(f"Total frames: {data['metadata']['totalFrames']}")
for s in data['scenes'][:5]:
    print(f"  {s['id']}: {s['startFrame']}-{s['endFrame']}")
