import { Easing, interpolate, useCurrentFrame } from "remotion";
import { FPS } from "../design-system";

export const secondsToFrames = (seconds: number): number =>
  Math.round(seconds * FPS);

export const framesToSeconds = (frames: number): number => frames / FPS;

/** Frame-driven interpolation with clamped ends and a sane default ease. */
export const useFrameRange = (
  startFrame: number,
  endFrame: number,
  outputRange: [number, number],
  easing = Easing.out(Easing.quad)
): number => {
  const frame = useCurrentFrame();
  return interpolate(frame, [startFrame, endFrame], outputRange, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
};

/** Returns 0 → 1 → 0 (fade-in, hold, fade-out) across a window. */
export const useFadeWindow = (
  enterStart: number,
  enterEnd: number,
  exitStart: number,
  exitEnd: number
): number => {
  const frame = useCurrentFrame();
  return interpolate(
    frame,
    [enterStart, enterEnd, exitStart, exitEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
};
