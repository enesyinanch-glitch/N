import React, { useLayoutEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

// GSAP must not play on its own clock in Remotion: build a paused
// timeline and seek it to the current frame's time on every render.
export const GsapDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const box = useRef<HTMLDivElement>(null);

  const tl = useMemo(() => gsap.timeline({ paused: true }), []);

  useLayoutEffect(() => {
    tl.clear()
      .fromTo(box.current, { y: -600, rotation: 0 }, { y: 0, rotation: 360, duration: 1.5, ease: "bounce.out" })
      .to(box.current, { scale: 1.5, duration: 0.5, ease: "power2.inOut" });
  }, [tl]);

  useLayoutEffect(() => {
    tl.seek(frame / fps, false);
  }, [tl, frame, fps]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#111", justifyContent: "center", alignItems: "center" }}>
      <div ref={box} style={{ width: 300, height: 300, borderRadius: 40, background: "#88ce02" }} />
    </AbsoluteFill>
  );
};
