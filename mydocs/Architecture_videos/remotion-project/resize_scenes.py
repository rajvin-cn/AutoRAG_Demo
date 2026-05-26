import json

path = r'C:\00_AI_Architect\19_AI_Product Engineering\Batch_2.0\PROJECT-6-AutoRAG-Architect\mydocs\Architecture_videos\remotion-project\data\voiceover-cues.json'
with open(path) as f:
    data = json.load(f)

FPS = 30

# Actual WAV durations in seconds (measured)
wav_durations = {
    'scene0':  48,
    'scene1':  57,
    'scene2':  72,
    'scene3':  71,
    'scene4':  94,
    'scene5':  87,
    'scene6':  121,
    'scene7':  49,
    'scene8':  52,
    'scene9':  44,
    'scene10': 35,
    'scene11': 48,
}

# Rebuild scene start/end frames sequentially based on WAV durations
cursor = 0
for scene in data['scenes']:
    sid = scene['id']
    dur_sec = wav_durations[sid]
    dur_frames = dur_sec * FPS
    scene['startFrame'] = cursor
    scene['endFrame'] = cursor + dur_frames
    cursor += dur_frames

total = cursor
data['metadata']['totalFrames'] = total

# Compute total duration string
mins = total // (FPS * 60)
secs = (total // FPS) % 60
data['metadata']['totalDuration'] = f"{mins}:{secs:02d}"

with open(path, 'w') as f:
    json.dump(data, f, indent=2)

print(f"Done. Total frames: {total} ({mins}:{secs:02d})")
for s in data['scenes']:
    frames = s['endFrame'] - s['startFrame']
    print(f"  {s['id']}: {s['startFrame']}-{s['endFrame']} ({frames//FPS}s)")
