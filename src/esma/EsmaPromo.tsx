import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { OVERLAP, SCENES, TOTAL, clamp } from "./theme";
import { Background, Curtain, Footer, SceneShell } from "./parts";
import { Alone, Approach, Play, Problems, Title } from "./scenes1";
import { How, Insta, Outro, Web } from "./scenes2";

const COMPONENTS: Record<string, React.FC> = {
  title: Title,
  problems: Problems,
  alone: Alone,
  approach: Approach,
  play: Play,
  how: How,
  web: Web,
  insta: Insta,
  outro: Outro,
};

/** Promo for Esma Yinanç — rebuilt from the original 40 s cut with overlapping hand-offs. */
export const EsmaPromo: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Background />
      <Curtain />
      {SCENES.map((s) => {
        const Comp = COMPONENTS[s.id];
        const dur = s.end - s.start;
        const last = s.end >= TOTAL;
        return (
          <Sequence key={s.id} from={s.start} durationInFrames={last ? dur : dur + OVERLAP} name={s.id}>
            <SceneShell dur={dur} exit={!last}>
              <Comp />
            </SceneShell>
          </Sequence>
        );
      })}
      <Footer />
      <Audio src={staticFile("esma/music.m4a")} volume={(f) => interpolate(f, [durationInFrames - 20, durationInFrames], [1, 0], clamp)} />
    </AbsoluteFill>
  );
};
