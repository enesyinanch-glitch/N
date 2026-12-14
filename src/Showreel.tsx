import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  AbsoluteFill,
  Easing,
  cancelRender,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { fade } from "@remotion/transitions/fade";
import { ThreeCanvas } from "@remotion/three";
import { Lottie, LottieAnimationData } from "@remotion/lottie";
import gsap from "gsap";
import { motion, interpolate as mInterpolate, backOut } from "motion/react";

const BG = "#0d0d12";
const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Small label that slides up at the bottom of every scene. */
const Label: React.FC<{ text: string; color: string }> = ({ text, color }) => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [8, 28], [60, 0], { ...clamp, easing: EASE_OUT });
  const o = interpolate(frame, [8, 28], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", bottom: 260, width: "100%", textAlign: "center", opacity: o, transform: `translateY(${y}px)` }}>
      <div style={{ fontFamily: FONT, fontSize: 84, fontWeight: 800, color: "white", letterSpacing: -2 }}>{text}</div>
      <div style={{ margin: "24px auto 0", height: 8, borderRadius: 4, background: color, width: interpolate(frame, [14, 40], [0, 220], { ...clamp, easing: EASE_OUT }) }} />
    </div>
  );
};

/** Scene 1: kinetic title, letters spring in one by one. */
const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const word = "MERHABA";
  const sub = interpolate(frame, [30, 50], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: BG, justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", fontFamily: FONT, fontWeight: 900, fontSize: 170, color: "white", letterSpacing: -6 }}>
        {word.split("").map((ch, i) => {
          const s = spring({ frame: frame - i * 3, fps, config: { damping: 12, stiffness: 140 } });
          return (
            <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - s) * 220}px) rotate(${(1 - s) * -25}deg)`, opacity: Math.min(1, s * 1.5) }}>
              {ch}
            </span>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: "58%", fontFamily: FONT, fontSize: 48, color: "#9aa0b4", opacity: sub, transform: `translateY(${(1 - sub) * 30}px)`, letterSpacing: 12 }}>
        MOTION GRAPHICS
      </div>
    </AbsoluteFill>
  );
};

/** Scene 2: three.js cube that springs in, floats and turns. */
const CubeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 10, stiffness: 90 } });
  const float = Math.sin(frame / 12) * 0.25;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #2a1530, ${BG} 70%)` }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 7], fov: 50 }}>
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 5, 5]} intensity={1.4} />
        <pointLight position={[-4, -2, 3]} intensity={30} color="#4cc9f0" />
        <mesh position={[0, 0.6 + float, 0]} scale={s * 0.8} rotation={[frame * 0.025 + 0.5, frame * 0.035, 0]}>
          <boxGeometry args={[2, 2, 2]} />
          <meshStandardMaterial color="#e94560" roughness={0.25} metalness={0.3} />
        </mesh>
      </ThreeCanvas>
      <Label text="three.js" color="#e94560" />
    </AbsoluteFill>
  );
};

/** Scene 3: GSAP timeline, staggered bounce, seeked to the current frame. */
const GsapScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const tl = useMemo(() => gsap.timeline({ paused: true }), []);
  useLayoutEffect(() => {
    tl.clear()
      .fromTo(refs.current, { y: -900, rotation: -90 }, { y: 0, rotation: 0, duration: 1, ease: "bounce.out", stagger: 0.12 })
      .to(refs.current, { scale: 1.15, duration: 0.25, ease: "power2.out", stagger: 0.06, yoyo: true, repeat: 1 });
  }, [tl]);
  useLayoutEffect(() => {
    tl.seek(frame / fps, false);
  }, [tl, frame, fps]);
  const colors = ["#88ce02", "#b5e853", "#5aa000"];
  return (
    <AbsoluteFill style={{ backgroundColor: BG, justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", gap: 50, marginTop: -200 }}>
        {colors.map((c, i) => (
          <div key={c} ref={(el) => { refs.current[i] = el; }} style={{ width: 220, height: 220, borderRadius: 48, background: c }} />
        ))}
      </div>
      <Label text="GSAP" color="#88ce02" />
    </AbsoluteFill>
  );
};

/** Scene 4: Lottie file played in sync with the video. */
const LottieScene: React.FC = () => {
  const [handle] = useState(() => delayRender("Loading Lottie"));
  const [data, setData] = useState<LottieAnimationData | null>(null);
  useEffect(() => {
    fetch(staticFile("circle.json"))
      .then((r) => r.json())
      .then((json) => { setData(json); continueRender(handle); })
      .catch((err) => cancelRender(err));
  }, [handle]);
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <AbsoluteFill style={{ top: 360, height: 1080 }}>
        {data ? <Lottie animationData={data} loop playbackRate={1.5} /> : null}
      </AbsoluteFill>
      <Label text="Lottie" color="#00cc99" />
    </AbsoluteFill>
  );
};

/** Scene 5: Motion easing helpers driven by the frame (render-safe). */
const MotionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const scale = mInterpolate([0, 0.8], [0, 1], { ease: backOut, clamp: true })(t);
  const rotate = mInterpolate([0, 2], [-90, 45], { ease: backOut, clamp: true })(t);
  const ring = interpolate(frame, [10, 50], [0.6, 1.8], { ...clamp, easing: EASE_OUT });
  const ringO = interpolate(frame, [10, 50], [0.8, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: BG, justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "absolute", top: 560, width: 360, height: 360, borderRadius: "50%", border: "10px solid #ff0088", transform: `scale(${ring})`, opacity: ringO }} />
      <motion.div style={{ position: "absolute", top: 600, width: 280, height: 280, borderRadius: 64, background: "linear-gradient(135deg, #ff0088, #7928ca)", scale, rotate }} />
      <Label text="Motion" color="#ff0088" />
    </AbsoluteFill>
  );
};

/** Scene 6: outro. */
const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14 } });
  const dots = ["#e94560", "#88ce02", "#00cc99", "#ff0088"];
  return (
    <AbsoluteFill style={{ backgroundColor: BG, justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 130, width: 900, textAlign: "center", lineHeight: 1.05, color: "white", transform: `scale(${0.8 + s * 0.2})`, opacity: s, letterSpacing: -4 }}>
        Made with Remotion
      </div>
      <div style={{ display: "flex", gap: 30, marginTop: 60 }}>
        {dots.map((c, i) => {
          const d = spring({ frame: frame - 10 - i * 4, fps, config: { damping: 9 } });
          return <div key={c} style={{ width: 50, height: 50, borderRadius: 25, background: c, transform: `scale(${d})` }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

const T = 15; // transition length in frames

export const SHOWREEL_DURATION = 75 + 75 + 75 + 75 + 75 + 75 - 5 * T;

export const Showreel: React.FC = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence durationInFrames={75}><Title /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: T, easing: EASE_OUT })} />
    <TransitionSeries.Sequence durationInFrames={75}><CubeScene /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={wipe({ direction: "from-left" })} timing={linearTiming({ durationInFrames: T, easing: EASE_OUT })} />
    <TransitionSeries.Sequence durationInFrames={75}><GsapScene /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: T, easing: EASE_OUT })} />
    <TransitionSeries.Sequence durationInFrames={75}><LottieScene /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={wipe({ direction: "from-top" })} timing={linearTiming({ durationInFrames: T, easing: EASE_OUT })} />
    <TransitionSeries.Sequence durationInFrames={75}><MotionScene /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
    <TransitionSeries.Sequence durationInFrames={75}><Outro /></TransitionSeries.Sequence>
  </TransitionSeries>
);
