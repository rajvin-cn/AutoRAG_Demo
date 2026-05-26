import React from "react";
import { AbsoluteFill, Audio, Composition, Loop, Sequence, staticFile } from "remotion";
import { FPS, TOTAL_FRAMES, VIDEO_HEIGHT, VIDEO_WIDTH } from "./design-system";
import { SCENES } from "./hooks/useVoiceoverCue";

// Scene components
import { Scene0 } from "./components/Scene0";
import { Scene1 } from "./components/Scene1";
import { Scene2 } from "./components/Scene2";
import { Scene3 } from "./components/Scene3";
import { Scene4 } from "./components/Scene4";
import { Scene5 } from "./components/Scene5";
import { Scene6 } from "./components/Scene6";
import { Scene7 } from "./components/Scene7";
import { Scene8 } from "./components/Scene8";
import { Scene9 } from "./components/Scene9";
import { Scene10 } from "./components/Scene10";
import { Scene11 } from "./components/Scene11";
import { Scene12 } from "./components/Scene12";

const SCENE_COMPONENTS = [
  Scene0, Scene1, Scene2, Scene3, Scene4, Scene5, Scene6,
  Scene7, Scene8, Scene9, Scene10, Scene11, Scene12,
];

/** Full 10-minute AutoRAG Architect architecture video. */
export const AutoRAGArchitect: React.FC = () => {
  const hasAudio = false; // master WAV not yet ready — per-scene audio wired in each scene component

  return (
    <AbsoluteFill style={{ background: "#05070D" }}>
      {/* Background music — loops for full video duration at feeble volume */}
      <Loop durationInFrames={8280 /* 4m36s @ 30fps */}>
        <Audio
          src={staticFile("music.mp3")}
          volume={0.03}
        />
      </Loop>

      {/* Voiceover master — enable once all scene WAVs are stitched */}
      {hasAudio && (
        <Audio
          src={staticFile("audio/voiceover-master.wav")}
          startFrom={0}
          volume={1}
        />
      )}

      {/* All 13 scenes sequenced by exact frame ranges (scene0–scene12) */}
      {SCENES.map((scene, i) => {
        const SceneComponent = SCENE_COMPONENTS[i];
        return (
          <Sequence
            key={scene.id}
            from={scene.startFrame}
            durationInFrames={scene.endFrame - scene.startFrame}
            name={scene.name}
          >
            <SceneComponent />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/** Remotion root — registers the composition. */
export const RemotionRoot: React.FC = () => (
  <Composition
    id="AutoRAGArchitect"
    component={AutoRAGArchitect}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={VIDEO_WIDTH}
    height={VIDEO_HEIGHT}
    defaultProps={{}}
  />
);
