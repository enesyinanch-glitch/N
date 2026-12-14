import React from "react";
import { Composition } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { Cube } from "./Cube";
import { GsapDemo } from "./GsapDemo";
import { LottieDemo } from "./LottieDemo";
import { MotionDemo } from "./MotionDemo";
import { Showreel, SHOWREEL_DURATION } from "./Showreel";
import { EsmaPromo } from "./esma/EsmaPromo";
import { EsmaFilm } from "./esma/film";
import { EsmaMotion } from "./esma/v3/EsmaMotion";
import { TOTAL } from "./esma/theme";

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
  <Composition id="Showreel" component={Showreel} durationInFrames={SHOWREEL_DURATION} fps={30} width={1080} height={1920} />
  <Composition id="EsmaPromo" component={EsmaPromo} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="EsmaFilm" component={EsmaFilm} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="EsmaMotion" component={EsmaMotion} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  </>
);
