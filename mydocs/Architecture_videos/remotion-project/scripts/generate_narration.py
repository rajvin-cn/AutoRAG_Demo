"""
AutoRAG Architect — Narration Generator
========================================
Reads data/voiceover-cues.json and produces public/audio/voiceover-master.wav.

Each dialogue cue is synthesised with pyttsx3. Pause cues insert exact-duration
silence. The clips are concatenated in frame-exact order and exported as a
single 48kHz mono WAV ready for Remotion.

Requirements:
    pip install pyttsx3 pydub numpy

Optional (better quality):
    pip install soundfile  # faster WAV write

Usage:
    python scripts/generate_narration.py              # default voice, rate 145
    python scripts/generate_narration.py --rate 160   # faster speech
    python scripts/generate_narration.py --voice 1    # alternate system voice index
"""
from __future__ import annotations

import argparse
import io
import json
import math
import struct
import sys
import tempfile
import wave
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
CUE_FILE = ROOT / "data" / "voiceover-cues.json"
OUT_FILE = ROOT / "public" / "audio" / "voiceover-master.wav"
TEMP_DIR = ROOT / "public" / "audio" / "_tmp"

SAMPLE_RATE = 48_000
CHANNELS = 1
BIT_DEPTH = 16  # 16-bit PCM
BYTES_PER_SAMPLE = BIT_DEPTH // 8
FPS = 30


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def frames_to_samples(frames: int) -> int:
    return int(frames / FPS * SAMPLE_RATE)


def seconds_to_samples(sec: float) -> int:
    return int(sec * SAMPLE_RATE)


def silence_samples(n_samples: int) -> bytes:
    """Return n_samples of 16-bit PCM silence."""
    return b"\x00\x00" * n_samples


def read_wav_samples(path: Path) -> bytes:
    """Read a WAV file and return raw 16-bit mono PCM bytes (resampled if needed)."""
    with wave.open(str(path), "rb") as w:
        src_sr = w.getframerate()
        src_ch = w.getnchannels()
        src_bw = w.getsampwidth()
        n = w.getnframes()
        raw = w.readframes(n)

    # Convert to 16-bit signed if needed
    if src_bw == 1:
        # 8-bit unsigned → 16-bit signed
        samples = bytes(
            struct.pack("<h", (b - 128) << 8) for b in raw
        )
    elif src_bw == 2:
        samples = raw
    else:
        # 24/32 bit — take most-significant 2 bytes
        samples = bytes()
        for i in range(0, len(raw), src_bw):
            chunk = raw[i : i + src_bw]
            # sign extend from src_bw
            val = int.from_bytes(chunk, "little", signed=True)
            val16 = max(-32768, min(32767, val >> ((src_bw - 2) * 8)))
            samples += struct.pack("<h", val16)

    # Stereo → mono (average channels)
    if src_ch == 2:
        mono = bytearray()
        for i in range(0, len(samples), 4):
            l = struct.unpack_from("<h", samples, i)[0]
            r = struct.unpack_from("<h", samples, i + 2)[0]
            mono += struct.pack("<h", (l + r) // 2)
        samples = bytes(mono)

    # Simple nearest-neighbour resample if sample rate differs
    if src_sr != SAMPLE_RATE:
        n_src = len(samples) // 2  # sample count
        n_dst = int(n_src * SAMPLE_RATE / src_sr)
        out = bytearray(n_dst * 2)
        for i in range(n_dst):
            src_i = min(int(i * src_sr / SAMPLE_RATE), n_src - 1)
            out[i * 2 : i * 2 + 2] = samples[src_i * 2 : src_i * 2 + 2]
        samples = bytes(out)

    return samples


def synthesise_to_wav(text: str, path: Path, rate: int, voice_index: int) -> None:
    """Use pyttsx3 to save speech for `text` to a WAV file."""
    try:
        import pyttsx3
    except ImportError:
        sys.exit("pyttsx3 not installed. Run: pip install pyttsx3")

    engine = pyttsx3.init()
    engine.setProperty("rate", rate)
    voices = engine.getProperty("voices")
    if voices and voice_index < len(voices):
        engine.setProperty("voice", voices[voice_index].id)
    engine.save_to_file(text, str(path))
    engine.runAndWait()
    engine.stop()


def write_wav(path: Path, pcm: bytes) -> None:
    """Write raw PCM bytes to a 48kHz 16-bit mono WAV file."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(CHANNELS)
        w.setsampwidth(BYTES_PER_SAMPLE)
        w.setframerate(SAMPLE_RATE)
        w.writeframes(pcm)


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(description="Generate AutoRAG Architect narration WAV")
    parser.add_argument("--rate", type=int, default=145, help="TTS speech rate (words/min)")
    parser.add_argument("--voice", type=int, default=0, help="Voice index (0=default system voice)")
    parser.add_argument("--dry-run", action="store_true", help="Print cue plan without synthesising")
    args = parser.parse_args()

    data = json.loads(CUE_FILE.read_text("utf-8"))
    scenes = data["scenes"]
    total_frames = data["metadata"]["totalFrames"]  # driven by metadata (currently 29400)
    total_samples = frames_to_samples(total_frames)

    print(f"AutoRAG Narrator — {len(scenes)} scenes, {sum(len(s['cues']) for s in scenes)} cues")
    print(f"Output: {OUT_FILE}")
    print(f"Speech rate: {args.rate} wpm  |  Voice index: {args.voice}")
    if args.dry_run:
        for scene in scenes:
            print(f"\n  Scene: {scene['name']}  [{scene['startFrame']}–{scene['endFrame']}]")
            for cue in scene["cues"]:
                t = cue["type"]
                txt = cue["text"][:60]
                print(f"    [{cue['frameStart']:5d}–{cue['frameEnd']:5d}]  {t:10s}  {txt}")
        return

    TEMP_DIR.mkdir(parents=True, exist_ok=True)

    # Allocate a zeroed buffer for the entire video duration
    pcm_buffer = bytearray(total_samples * BYTES_PER_SAMPLE)

    # Build flat cue list with ABSOLUTE frame positions (scene.startFrame + relative cue offset)
    all_cues = []
    for scene in scenes:
        scene_start = scene["startFrame"]
        for cue in scene["cues"]:
            all_cues.append({
                **cue,
                "frameStart": scene_start + cue["frameStart"],
                "frameEnd":   scene_start + cue["frameEnd"],
            })
    all_cues.sort(key=lambda c: c["frameStart"])

    n = len(all_cues)
    for idx, cue in enumerate(all_cues):
        cue_type = cue.get("type", "dialogue")
        text = cue.get("text", "")
        frame_start = cue["frameStart"]
        frame_end = cue["frameEnd"]
        cue_samples = frames_to_samples(frame_end - frame_start)
        buf_offset = frames_to_samples(frame_start) * BYTES_PER_SAMPLE

        print(f"  [{idx+1:3d}/{n}] {cue_type:10s} frame {frame_start:5d}  {text[:50]}")

        if cue_type == "pause" or text.startswith("["):
            # silence — already zeroed in buffer
            continue

        # Synthesise speech
        tmp_raw = TEMP_DIR / f"cue_{idx:04d}_raw.wav"
        tmp_16k = TEMP_DIR / f"cue_{idx:04d}.wav"
        synthesise_to_wav(text, tmp_raw, args.rate, args.voice)

        if not tmp_raw.exists() or tmp_raw.stat().st_size < 44:
            print(f"    ⚠  Synthesis produced empty file for cue {idx} — inserting silence")
            continue

        speech_pcm = read_wav_samples(tmp_raw)

        # Fit speech into the cue's allocated sample window (truncate or pad)
        target_len = cue_samples * BYTES_PER_SAMPLE
        if len(speech_pcm) > target_len:
            speech_pcm = speech_pcm[:target_len]
        else:
            speech_pcm = speech_pcm + b"\x00\x00" * (
                (target_len - len(speech_pcm)) // 2
            )

        # Write into the master buffer at the correct offset
        end_offset = buf_offset + len(speech_pcm)
        if end_offset > len(pcm_buffer):
            end_offset = len(pcm_buffer)
            speech_pcm = speech_pcm[: end_offset - buf_offset]
        pcm_buffer[buf_offset:end_offset] = speech_pcm

    # Write final WAV
    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    write_wav(OUT_FILE, bytes(pcm_buffer))

    size_mb = OUT_FILE.stat().st_size / (1024 * 1024)
    duration_s = total_samples / SAMPLE_RATE
    print(f"\n[OK] Done! {OUT_FILE}")
    print(f"   Duration : {duration_s:.1f}s ({duration_s/60:.1f} min)")
    print(f"   Size     : {size_mb:.1f} MB")
    print(f"\nNext step: npx remotion studio  (from remotion-project/)")


if __name__ == "__main__":
    main()
