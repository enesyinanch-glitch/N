import React from "react";
import { motion, interpolate, backOut } from "motion/react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

// Motion (formerly Framer Motion) plays on the real clock, which breaks
// Remotion renders. Frame-safe use: drive style from the frame and use
// Motion only for its easing/interpolation helpers. Avoid animate/exit/layout.
export const MotionDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const scale = interpolate([0, 1], [0, 1], { ease: backOut, clamp: true })(t);
  const rotate = interpolate([0, 3], [0, 180], { clamp: true })(t);

  return (
    <AbsoluteFill style={{ backgroundColor: "#111", justifyContent: "center", alignItems: "center" }}>
      <motion.div style={{ width: 300, height: 300, borderRadius: 60, background: "#ff0088", scale, rotate }} />
    </AbsoluteFill>
  );
};
