import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, OUT, IN_OUT, OVERLAP, SANS, SCENES, clamp } from "./theme";

/** 0→1 entrance progress, starting at `delay` frames. */
export const useEnter = (delay = 0, dur = 20) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [delay, delay + dur], [0, 1], { ...clamp, easing: OUT });
};

/** Fades/blurs/rises its children in. Used for almost every text line. */
export const Rise: React.FC<{ delay?: number; dist?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ delay = 0, dist = 50, style, children }) => {
  const p = useEnter(delay, 22);
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * dist}px)`, filter: `blur(${(1 - p) * 10}px)`, ...style }}>
      {children}
    </div>
  );
};

/** Text revealed from behind a mask, line rises from below. */
export const MaskUp: React.FC<{ delay?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ delay = 0, style, children }) => {
  const p = useEnter(delay, 24);
  return (
    <div style={{ overflow: "hidden", paddingBottom: "0.08em", ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * 110}%)` }}>{children}</div>
    </div>
  );
};

/** Per-letter spring pop for heavy words. */
export const Letters: React.FC<{ text: string; delay?: number; stagger?: number; style?: React.CSSProperties }> = ({ text, delay = 0, stagger = 2, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", justifyContent: "center", ...style }}>
      {Array.from(text).map((ch, i) => {
        const s = spring({ frame: frame - delay - i * stagger, fps, config: { damping: 14, stiffness: 160 } });
        return (
          <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 70}px) scale(${0.7 + 0.3 * s})` }}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Wraps a scene: everything drifts up and blurs out during the overlap with
 * the next scene, so scenes hand over instead of cutting.
 */
export const SceneShell: React.FC<{ dur: number; children: React.ReactNode; exit?: boolean }> = ({ dur, children, exit = true }) => {
  const frame = useCurrentFrame();
  const p = exit ? interpolate(frame, [dur - 8, dur + 6], [0, 1], { ...clamp, easing: IN_OUT }) : 0;
  return (
    <AbsoluteFill style={{ opacity: 1 - p, transform: `translateY(${-p * 90}px)`, filter: `blur(${p * 12}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

/** Paper background with a slowly drifting dot grid; colour follows the scene. */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const bg = interpolateColors(frame, [0, 770, 800, 1040, 1070], [C.cream, C.cream, C.sage, C.sage, C.cream]);
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${C.line} 2px, transparent 2.5px)`,
          backgroundSize: "44px 44px",
          backgroundPosition: `${frame * 0.15}px ${frame * 0.3}px`,
          opacity: 0.7,
        }}
      />
    </AbsoluteFill>
  );
};

/** Tan cover of the opening scene, lifted away like a curtain. */
export const Curtain: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [88, 112], [0, 1], { ...clamp, easing: IN_OUT });
  return <AbsoluteFill style={{ backgroundColor: C.tan, clipPath: `inset(0 0 ${p * 100}% 0)` }} />;
};

/** Rolls between two strings when `key` changes. */
const Roll: React.FC<{ items: string[]; idx: number; p: number; style?: React.CSSProperties }> = ({ items, idx, p, style }) => {
  const prev = items[Math.max(0, idx - 1)];
  const cur = items[idx];
  const same = prev === cur || idx === 0;
  return (
    <div style={{ position: "relative", overflow: "hidden", height: "1.3em", ...style }}>
      {!same && <div style={{ position: "absolute", transform: `translateY(${-p * 100}%)`, opacity: 1 - p }}>{prev}</div>}
      <div style={{ transform: `translateY(${same ? 0 : (1 - p) * 100}%)`, opacity: same ? 1 : p }}>{cur}</div>
    </div>
  );
};

/** Persistent footer: label and page counter roll over at every scene change. */
export const Footer: React.FC = () => {
  const frame = useCurrentFrame();
  let idx = 0;
  SCENES.forEach((s, i) => {
    if (frame >= s.start) idx = i;
  });
  const p = interpolate(frame - SCENES[idx].start, [0, 16], [0, 1], { ...clamp, easing: OUT });
  const color = interpolateColors(frame, [90, 110], [C.navy, C.gray]);
  const lineW = interpolate(frame, [4, 34], [0, 960], { ...clamp, easing: OUT });
  const fade = interpolate(frame, [8, 24, 1175, 1200], [0, 1, 1, 1], clamp);
  const text: React.CSSProperties = { fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: 5, color };
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1540, opacity: fade }}>
      <div style={{ height: 2, width: lineW, background: color, opacity: 0.35 }} />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 22 }}>
        <Roll items={SCENES.map((s) => s.label)} idx={idx} p={p} style={text} />
        <div style={{ display: "flex", ...text }}>
          <Roll items={SCENES.map((s) => s.n)} idx={idx} p={p} />
          <span>&nbsp;/ 08</span>
        </div>
      </div>
    </div>
  );
};

/** Mouse pointer that glides between points and "clicks" (dips) at clickAt. */
export const Cursor: React.FC<{ path: { f: number; x: number; y: number }[]; clickAt: number }> = ({ path, clickAt }) => {
  const frame = useCurrentFrame();
  const fs = path.map((p) => p.f);
  const x = interpolate(frame, fs, path.map((p) => p.x), { ...clamp, easing: IN_OUT });
  const y = interpolate(frame, fs, path.map((p) => p.y), { ...clamp, easing: IN_OUT });
  const press = interpolate(frame, [clickAt - 3, clickAt, clickAt + 5], [1, 0.8, 1], clamp);
  const ring = interpolate(frame, [clickAt, clickAt + 14], [0, 1], clamp);
  const o = interpolate(frame, [fs[0], fs[0] + 8], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, pointerEvents: "none" }}>
      {frame >= clickAt && ring < 1 && (
        <div style={{ position: "absolute", left: -40 * ring, top: -40 * ring, width: 80 * ring, height: 80 * ring, borderRadius: "50%", border: `4px solid ${C.tan}`, opacity: 1 - ring }} />
      )}
      <svg width="56" height="56" viewBox="0 0 24 24" style={{ transform: `scale(${press})`, transformOrigin: "0 0", filter: "drop-shadow(0 4px 6px rgba(0,0,0,.25))" }}>
        <path d="M3 2l7 19 2.5-7.5L20 11z" fill="white" stroke={C.ink} strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
