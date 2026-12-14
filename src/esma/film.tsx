import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { C, SCENES, TOTAL, clamp, IN_OUT } from "./theme";
import { Footer } from "./parts";
import { Alone, Approach, Play, Problems, Title } from "./scenes1";
import { How, Insta, Outro, Web } from "./scenes2";

/* ------------------------------------------------------------------ */
/* World layout: every scene lives on one big canvas; the camera flies */
/* ------------------------------------------------------------------ */

type Place = { id: string; x: number; y: number; r: number; Comp: React.FC; from?: number };

const PLACES: Place[] = [
  { id: "title", x: 0, y: 0, r: 0, Comp: Title },
  { id: "problems", x: 1400, y: 700, r: -4, Comp: Problems },
  { id: "alone", x: 2800, y: 0, r: 3, Comp: Alone },
  { id: "approach", x: 4200, y: 700, r: -3, Comp: Approach },
  { id: "play", x: 4200, y: 2900, r: 4, Comp: Play },
  { id: "how", x: 2800, y: 3600, r: -2, Comp: How },
  { id: "web", x: 1400, y: 2900, r: 3, Comp: Web },
  { id: "insta", x: 0, y: 3600, r: -3, Comp: Insta },
  { id: "outro", x: 2100, y: 5900, r: 0, Comp: Outro, from: 1058 },
];

const W = 1080;
const H = 1920;

/* ----------------------------- camera ----------------------------- */

type Key = { f: number; x: number; y: number; z: number; r: number; ease?: number };

/** Camera keyframes: arrive, drift while the scene plays, swoop out to the next one. */
const buildKeys = (): Key[] => {
  const keys: Key[] = [];
  PLACES.forEach((p, i) => {
    const s = SCENES[i];
    const next = PLACES[i + 1];
    const dx = next ? Math.sign(next.x - p.x) : 0;
    const dy = next ? Math.sign(next.y - p.y) : 0;
    const arrive = i === 0 ? 0 : p.id === "outro" ? 1106 : s.start + 14;
    const depart = s.end - 10;
    keys.push({ f: arrive, x: p.x, y: p.y, z: i === 0 ? 1.0 : 1.0, r: p.r, ease: 0.35 });
    if (p.id === "outro") {
      keys.push({ f: TOTAL, x: p.x, y: p.y - 20, z: 1.05, r: p.r });
      return;
    }
    keys.push({ f: depart, x: p.x + dx * 30, y: p.y + dy * 30, z: 1.06, r: p.r + (i % 2 ? 1 : -1), ease: 0.35 });
    if (!next) return;
    if (next.id === "outro") {
      // pull all the way back to show the whole journey, then dive into the signature
      keys.push({ f: 1066, x: 2100, y: 3000, z: 0.225, r: 0 });
      keys.push({ f: 1086, x: 2100, y: 5800, z: 0.45, r: 0, ease: 0.6 });
      return;
    }
    const nextArrive = SCENES[i + 1].start + 14;
    keys.push({ f: Math.round((depart + nextArrive) / 2), x: (p.x + next.x) / 2, y: (p.y + next.y) / 2, z: 0.52, r: (p.r + next.r) / 2 });
  });
  return keys;
};

const KEYS = buildKeys();

/** Cubic Hermite through all keys, tangents scaled by time so speed never jumps. */
const camAt = (f: number) => {
  const k = KEYS;
  if (f <= k[0].f) return k[0];
  if (f >= k[k.length - 1].f) return k[k.length - 1];
  let i = 0;
  while (k[i + 1].f <= f) i++;
  const a = k[i];
  const b = k[i + 1];
  const dt = b.f - a.f;
  const t = (f - a.f) / dt;
  const h00 = 2 * t ** 3 - 3 * t ** 2 + 1;
  const h10 = t ** 3 - 2 * t ** 2 + t;
  const h01 = -2 * t ** 3 + 3 * t ** 2;
  const h11 = t ** 3 - t ** 2;
  const tangent = (j: number, ch: (q: Key) => number) => {
    const p = k[Math.max(0, j - 1)];
    const n = k[Math.min(k.length - 1, j + 1)];
    const m = (ch(n) - ch(p)) / Math.max(1, n.f - p.f);
    return m * (k[j].ease ?? 1);
  };
  const ch = (g: (q: Key) => number) => h00 * g(a) + h10 * dt * tangent(i, g) + h01 * g(b) + h11 * dt * tangent(i + 1, g);
  return {
    f,
    x: ch((q) => q.x),
    y: ch((q) => q.y),
    z: Math.exp(ch((q) => Math.log(q.z))),
    r: ch((q) => q.r),
  };
};

const camTransform = (c: { x: number; y: number; z: number; r: number }, depth = 1) =>
  `translate(${W / 2}px, ${H / 2}px) rotate(${-c.r}deg) scale(${c.z}) translate(${-c.x * depth}px, ${-c.y * depth}px)`;

/* ------------------------------ thread ----------------------------- */

const edgePoint = (p: Place, toward: Place, out: boolean) => {
  const dx = toward.x - p.x;
  const dy = toward.y - p.y;
  const t = Math.min(dx ? (W / 2 + 40) / Math.abs(dx) : Infinity, dy ? (H / 2 + 40) / Math.abs(dy) : Infinity);
  return { x: p.x + dx * t, y: p.y + dy * t, out };
};

const SEGMENTS = PLACES.slice(0, -2).map((p, i) => {
  const n = PLACES[i + 1];
  const a = edgePoint(p, n, true);
  const b = edgePoint(n, p, false);
  const bend = Math.min(110, Math.hypot(b.x - a.x, b.y - a.y) * 0.12) * (i % 2 ? 1 : -1);
  const mx = (a.x + b.x) / 2 + bend;
  const my = (a.y + b.y) / 2 - bend;
  const d = `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
  const start = SCENES[i].end - 14;
  const end = SCENES[i + 1].start + 8;
  return { d, start, end, len: getLength(d) };
});

const Thread: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
      {SEGMENTS.map((s, i) => {
        const p = interpolate(frame, [s.start, s.end], [0, 1], { ...clamp, easing: IN_OUT });
        if (p <= 0) return null;
        const ev = evolvePath(p, s.d);
        const tip = getPointAtLength(s.d, s.len * p);
        return (
          <g key={i}>
            <path d={s.d} fill="none" stroke={C.tan} strokeWidth={10} strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
            {tip && <circle cx={tip.x} cy={tip.y} r={26} fill={C.tan} />}
          </g>
        );
      })}
    </svg>
  );
};

/* ------------------------------ decor ------------------------------ */

const DECOR = Array.from({ length: 70 }).map((_, i) => ({
  x: -1500 + random(`x${i}`) * 8000,
  y: -1500 + random(`y${i}`) * 9500,
  kind: Math.floor(random(`k${i}`) * 4),
  size: 30 + random(`s${i}`) * 90,
  spin: (random(`r${i}`) - 0.5) * 2,
  front: random(`d${i}`) > 0.78,
}));

const Shape: React.FC<{ kind: number; size: number; color: string }> = ({ kind, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6">
    {kind === 0 && <circle cx="12" cy="12" r="9" />}
    {kind === 1 && <rect x="4" y="4" width="16" height="16" rx="3" />}
    {kind === 2 && <path d="M12 3l9 17H3z" strokeLinejoin="round" />}
    {kind === 3 && <circle cx="12" cy="12" r="5" fill={color} stroke="none" />}
  </svg>
);

/** A parallax layer: depth < 1 drifts slower (far away), > 1 faster (close to lens). */
const DecorLayer: React.FC<{ cam: ReturnType<typeof camAt>; depth: number; front: boolean }> = ({ cam, depth, front }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: camTransform(cam, depth) }}>
        {DECOR.filter((d) => d.front === front).map((d, i) => (
          <div key={i} style={{ position: "absolute", left: d.x * depth, top: d.y * depth, transform: `rotate(${frame * d.spin}deg)`, opacity: front ? 0.35 : 0.5, filter: front ? "blur(3px)" : undefined }}>
            <Shape kind={d.kind} size={d.size * (front ? 2.2 : 1)} color={front ? C.tan : C.line} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------ film ------------------------------- */

export const EsmaFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const cam = camAt(frame);
  const prev = camAt(Math.max(0, frame - 1));
  const speed = Math.hypot(cam.x - prev.x, cam.y - prev.y) * cam.z + Math.abs(Math.log(cam.z / prev.z)) * 900;
  const blur = Math.min(5, Math.max(0, speed - 8) / 14);

  return (
    <AbsoluteFill style={{ backgroundColor: C.cream, overflow: "hidden" }}>
      <DecorLayer cam={cam} depth={0.6} front={false} />
      <AbsoluteFill style={{ filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
        <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: camTransform(cam) }}>
          {/* dot grid painted on the world itself, so it travels with the camera */}
          <div style={{ position: "absolute", left: -3000, top: -3000, width: 11000, height: 13000, backgroundImage: `radial-gradient(${C.line} 3px, transparent 3.5px)`, backgroundSize: "60px 60px" }} />
          {/* sage zone behind the online scenes */}
          <div style={{ position: "absolute", left: -800, top: 1750, width: 3000, height: 3050, borderRadius: 160, background: C.sage }} />
          {/* tan card of the opening */}
          <div style={{ position: "absolute", left: -W / 2, top: -H / 2, width: W, height: H, borderRadius: 48, background: C.tan, boxShadow: "0 60px 120px rgba(120,80,40,.25)" }} />
          <Thread />
          {PLACES.map((p, i) => (
            <div key={p.id} style={{ position: "absolute", left: p.x - W / 2, top: p.y - H / 2, width: W, height: H, transform: `rotate(${p.r}deg)` }}>
              <Sequence from={p.from ?? SCENES[i].start} layout="none" name={p.id}>
                <div style={{ position: "absolute", inset: 0 }}>
                  <p.Comp />
                </div>
              </Sequence>
            </div>
          ))}
        </div>
      </AbsoluteFill>
      <DecorLayer cam={cam} depth={1.5} front />
      <Footer />
      <Audio src={staticFile("esma/music.m4a")} volume={(f) => interpolate(f, [durationInFrames - 20, durationInFrames], [1, 0], clamp)} />
    </AbsoluteFill>
  );
};
