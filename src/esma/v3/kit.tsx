import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, OUT, IN_OUT, clamp } from "../theme";

export const W = 1080;
export const H = 1920;

/** Beat grid of the music: a beat every 15 frames, strong beat every 30, first at frame 14. */
export const BEAT0 = 14;
export const lastBeat = (f: number, every = 30) => (f < BEAT0 ? -999 : BEAT0 + Math.floor((f - BEAT0) / every) * every);

export const e = (f: number, a: number, b: number, easing = OUT) => interpolate(f, [a, b], [0, 1], { ...clamp, easing });
export const eio = (f: number, a: number, b: number) => e(f, a, b, IN_OUT);

export const usePop = (delay: number, damping = 10, stiffness = 170) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness } });
};

/* ---------------------------- background ---------------------------- */

type BgEvent = { f: number; color: string; type: "iris" | "up" | "cut"; x?: number; y?: number; dur?: number };

/** Colour fields change with circle reveals or slides, never with a cut you can see. */
export const BG_EVENTS: BgEvent[] = [
  { f: 0, color: C.tan, type: "iris", x: 540, y: 960, dur: 16 },
  { f: 92, color: C.cream, type: "iris", x: 540, y: 960, dur: 14 },
  { f: 258, color: C.navy, type: "iris", x: 540, y: 760, dur: 16 },
  { f: 352, color: C.cream, type: "iris", x: 90, y: 760, dur: 14 },
  { f: 498, color: C.tanLight, type: "up", dur: 14 },
  { f: 668, color: C.cream, type: "cut" },
  { f: 772, color: C.olive, type: "cut" },
  { f: 920, color: C.tan, type: "iris", x: 540, y: 1000, dur: 16 },
  { f: 1036, color: C.cream, type: "iris", x: 262, y: 742, dur: 16 },
];

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  let base = C.cream;
  let active: BgEvent | null = null;
  for (const ev of BG_EVENTS) {
    const end = ev.f + (ev.dur ?? 0);
    if (frame >= end) base = ev.color;
    else if (frame >= ev.f) active = ev;
  }
  let overlay: React.ReactNode = null;
  if (active) {
    const p = eio(frame, active.f, active.f + (active.dur ?? 1));
    if (active.type === "iris") {
      const r = p * 2300;
      overlay = <div style={{ position: "absolute", left: active.x! - r, top: active.y! - r, width: r * 2, height: r * 2, borderRadius: "50%", background: active.color }} />;
    } else if (active.type === "up") {
      overlay = <AbsoluteFill style={{ background: active.color, transform: `translateY(${(1 - p) * 100}%)` }} />;
    }
  }
  return <AbsoluteFill style={{ background: base }}>{overlay}</AbsoluteFill>;
};

/* ------------------------------ camera ------------------------------ */

/** Whole-frame camera: a punch on every strong beat and a slow sway, so nothing is ever still. */
export const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const b = lastBeat(frame, 30);
  const punch = Math.exp(-(frame - b) / 5) * (frame - b >= 0 ? 1 : 0);
  const s = 1.03 + punch * 0.025;
  const rot = Math.sin(frame / 38) * 0.9 + Math.sin(frame / 17) * 0.25;
  const x = Math.sin(frame / 53) * 10;
  const y = Math.cos(frame / 47) * 12;
  return <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s}) rotate(${rot}deg)` }}>{children}</AbsoluteFill>;
};

/* ------------------------------ helpers ----------------------------- */

/** Ambient floating shapes that drift through every scene. */
export const Drift: React.FC<{ color: string; count?: number; seed: string; opacity?: number }> = ({ color, count = 14, seed, opacity = 0.5 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      {Array.from({ length: count }).map((_, i) => {
        const sx = random(`${seed}x${i}`) * W;
        const sy = random(`${seed}y${i}`) * H;
        const sp = 0.6 + random(`${seed}s${i}`) * 1.6;
        const kind = Math.floor(random(`${seed}k${i}`) * 4);
        const size = 18 + random(`${seed}z${i}`) * 34;
        const y = (((sy - frame * sp * 2) % (H + 200)) + H + 200) % (H + 200) - 100;
        const x = sx + Math.sin(frame / 20 + i) * 30;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `rotate(${frame * sp * 3}deg)` }}>
            <Glyph kind={kind} size={size} color={color} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Glyph: React.FC<{ kind: number; size: number; color: string; fill?: boolean; stroke?: number }> = ({ kind, size, color, fill, stroke = 2.4 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? color : "none"} stroke={fill ? "none" : color} strokeWidth={stroke} strokeLinejoin="round">
    {kind === 0 && <circle cx="12" cy="12" r="8" />}
    {kind === 1 && <rect x="4.5" y="4.5" width="15" height="15" rx="2" />}
    {kind === 2 && <path d="M12 4l8.5 15h-17z" />}
    {kind === 3 && <path d="M12 3v18M3 12h18" strokeLinecap="round" />}
  </svg>
);

/** Ring that expands and fades: used for beat ripples and bursts. */
export const Ripple: React.FC<{ at: number; x: number; y: number; color: string; max?: number; width?: number; dur?: number }> = ({ at, x, y, color, max = 400, width = 6, dur = 22 }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + dur) return null;
  const p = e(frame, at, at + dur);
  const r = p * max;
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `${width * (1 - p) + 1}px solid ${color}`, opacity: 1 - p }} />;
};

/** Confetti / particle burst from a point. */
export const Burst: React.FC<{ at: number; x: number; y: number; colors: string[]; n?: number; power?: number; seed: string }> = ({ at, x, y, colors, n = 18, power = 360, seed }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 40) return null;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const v = power * (0.5 + random(`${seed}v${i}`) * 0.7);
        const p = e(t, 0, 30);
        const px = x + Math.cos(a) * v * p;
        const py = y + Math.sin(a) * v * p + t * t * 0.25;
        return (
          <div key={i} style={{ position: "absolute", left: px, top: py, opacity: 1 - e(t, 18, 40), transform: `rotate(${t * 12 + i * 40}deg)` }}>
            <Glyph kind={i % 4 === 3 ? 0 : i % 4} size={18 + (i % 3) * 8} color={colors[i % colors.length]} fill={i % 2 === 0} />
          </div>
        );
      })}
    </>
  );
};

export const mixColor = (p: number, a: string, b: string) => interpolateColors(p, [0, 1], [a, b]);
