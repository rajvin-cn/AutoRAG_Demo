import { useCurrentFrame } from "remotion";
import cueData from "../../data/voiceover-cues.json";

export type Cue = {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  frameStart: number;
  frameEnd: number;
  type: "dialogue" | "pause" | string;
  visualHint?: string;
  duration?: number;
};

export type Scene = {
  id: string;
  name: string;
  timecode: string;
  startFrame: number;
  endFrame: number;
  cues: Cue[];
};

type CueMap = {
  metadata: Record<string, unknown>;
  scenes: Scene[];
};

export const CUE_MAP = cueData as unknown as CueMap;

/** All scenes in playback order. */
export const SCENES = CUE_MAP.scenes;

/** Find the cue active at the current frame (within a given scene). */
export const useActiveCue = (sceneId: string): Cue | undefined => {
  const frame = useCurrentFrame();
  const scene = SCENES.find((s) => s.id === sceneId);
  if (!scene) return undefined;
  return scene.cues.find(
    (c) => frame >= c.frameStart && frame < c.frameEnd
  );
};

/** Find the active dialogue cue (skips [PAUSE] cues). */
export const useActiveDialogue = (sceneId: string): Cue | undefined => {
  const frame = useCurrentFrame();
  const scene = SCENES.find((s) => s.id === sceneId);
  if (!scene) return undefined;
  return scene.cues.find(
    (c) =>
      c.type === "dialogue" &&
      frame >= c.frameStart &&
      frame < c.frameEnd
  );
};
