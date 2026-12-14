import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

export const Cube: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <ThreeCanvas width={width} height={height}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 3, 3]} />
        <mesh rotation={[frame * 0.03, frame * 0.04, 0]}>
          <boxGeometry args={[2, 2, 2]} />
          <meshStandardMaterial color="#e94560" />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
