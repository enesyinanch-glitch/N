import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useVideoConfig } from "remotion";
import { clamp } from "../theme";
import { Background, Camera } from "./kit";
import { Alone, Approach, Problems, Title } from "./scenesA";
import { How, InstaWrap, OutroWrap, Play, WebWrap } from "./scenesB";

/** Third cut: everything keeps moving, every scene change is one object turning into the next. */
export const EsmaMotion: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Background />
      <Camera>
        <Title />
        <Problems />
        <Alone />
        <Approach />
        <Play />
        <How />
        <WebWrap />
        <InstaWrap />
        <OutroWrap />
      </Camera>
      <Audio src={staticFile("esma/music.m4a")} volume={(f) => interpolate(f, [durationInFrames - 20, durationInFrames], [1, 0], clamp)} />
    </AbsoluteFill>
  );
};
