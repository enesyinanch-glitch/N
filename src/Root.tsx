import React from "react";
import { Composition } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { Cube } from "./Cube";
import { GsapDemo } from "./GsapDemo";
import { LottieDemo } from "./LottieDemo";
import { MotionDemo } from "./MotionDemo";

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="HelloWorld"
    component={HelloWorld}
    durationInFrames={90}
    fps={30}
    width={1080}
    height={1920}
  />
  <Composition id="Cube" component={Cube} durationInFrames={90} fps={30} width={1080} height={1920} />
  <Composition id="GsapDemo" component={GsapDemo} durationInFrames={90} fps={30} width={1080} height={1920} />
  <Composition id="LottieDemo" component={LottieDemo} durationInFrames={90} fps={30} width={1080} height={1080} />
  <Composition id="MotionDemo" component={MotionDemo} durationInFrames={90} fps={30} width={1080} height={1080} />
  </>
);
