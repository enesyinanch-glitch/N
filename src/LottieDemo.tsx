import React, { useEffect, useState } from "react";
import { Lottie, LottieAnimationData } from "@remotion/lottie";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile } from "remotion";

// Put any .json from LottieFiles in /public and change the file name below.
export const LottieDemo: React.FC = () => {
  const [handle] = useState(() => delayRender("Loading Lottie"));
  const [data, setData] = useState<LottieAnimationData | null>(null);

  useEffect(() => {
    fetch(staticFile("circle.json"))
      .then((r) => r.json())
      .then((json) => { setData(json); continueRender(handle); })
      .catch((err) => cancelRender(err));
  }, [handle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      {data ? <Lottie animationData={data} loop /> : null}
    </AbsoluteFill>
  );
};
