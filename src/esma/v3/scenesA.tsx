import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { C, HEAVY, SANS, SERIF, clamp } from "../theme";
import { Burst, Drift, H, Ripple, W, e, eio, lastBeat, mixColor } from "./kit";

const serif = (size: number, color: string): React.CSSProperties => ({ fontFamily: SERIF, fontStyle: "italic", fontSize: size, color, lineHeight: 1.15, whiteSpace: "nowrap" });
const heavy = (size: number, color: string): React.CSSProperties => ({ fontFamily: HEAVY, fontWeight: 900, fontSize: size, color, letterSpacing: -2, lineHeight: 1 });
const abs = (top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", ...extra });

const useSpring = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (delay: number, damping = 10, stiffness = 170) => spring({ frame: frame - delay, fps, config: { damping, stiffness } });
};

/* ================================ 01 TITLE ================================ */

export const Title: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSpring();
  if (f > 112) return null;
  const boom = eio(f, 86, 104);
  const word = Array.from("PSİKOLOG");
  const line = e(f, 6, 30) * 940;
  const q = f > 60 ? Math.sin(f / 3) * 8 * Math.exp(-(f - 60) / 25) : 0;
  return (
    <AbsoluteFill>
      <Drift color="rgba(255,255,255,.55)" seed="t" count={10} />
      <div style={{ position: "absolute", top: 330, left: 70, right: 70, opacity: 1 - boom, transform: `translateY(${-boom * 200}px)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 600, fontSize: 23, letterSpacing: 3, color: C.navy, transform: `translateY(${(1 - e(f, 10, 26)) * -40}px)`, opacity: e(f, 10, 26) }}>
          <span>ÇOCUK & EBEVEYN DANIŞMANLIĞI</span>
          <span>ŞİŞLİ · KADIKÖY · ONLINE</span>
        </div>
        <div style={{ height: 3, width: line, background: C.navy, marginTop: 20 }} />
      </div>
      <div style={{ position: "absolute", top: 690, left: 70, transform: `translateX(${(1 - sp(12, 13)) * -900 - boom * 900}px) skewX(${(1 - sp(12, 13)) * -20}deg)` }}>
        <span style={serif(96, "white")}>Çocuğun için</span>
      </div>
      <div style={{ position: "absolute", top: 820, left: 60, display: "flex" }}>
        {word.map((ch, i) => {
          const s = sp(18 + i * 2, 8, 180);
          const bob = f > 50 ? Math.sin((f - 50) / 6 + i * 0.8) * 7 : 0;
          const a = random(`pa${i}`) * Math.PI * 2;
          const v = 700 + random(`pv${i}`) * 600;
          return (
            <span key={i} style={{ ...heavy(166, C.navy), display: "inline-block", transform: `translate(${Math.cos(a) * v * boom}px, ${(1 - s) * -1100 + bob + Math.sin(a) * v * boom}px) rotate(${(1 - s) * (i % 2 ? 40 : -40) + boom * (i % 2 ? 160 : -160)}deg) scale(${1 + boom * 1.5})`, opacity: 1 - e(f, 96, 106) }}>
              {ch}
            </span>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1030, right: 70, transform: `translateX(${(1 - sp(38, 13)) * 900 + boom * 900}px)` }}>
        <span style={serif(96, "white")}>mu arıyorsun</span>
        <span style={{ ...serif(96, "white"), display: "inline-block", transform: `rotate(${q}deg)` }}>?</span>
      </div>
    </AbsoluteFill>
  );
};

/* =============================== 01 PROBLEMS ============================== */

const PROBLEMS = [
  ["ÖFKE", "Öfke nöbetleri"],
  ["KORKU", "Gece korkuları"],
  ["UYUM", "Okula uyum zorluğu"],
  ["KISKANÇLIK", "Kardeş kıskançlığı"],
  ["KAYGI", "Ayrılma kaygısı"],
];
const HITS = [119, 149, 179, 209, 239];
export const DOT = { x: 540, y: 760 };

export const Problems: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSpring();
  if (f < 90 || f > 280) return null;
  const wallIn = e(f, 94, 112);
  const out = e(f, 250, 262);
  const words = PROBLEMS.map((p) => p[0]);
  const q = "Çocuğunda bunlardan biri var mı?".split(" ");
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: wallIn * 0.6 * (1 - out), justifyContent: "center", gap: 14, overflow: "hidden", WebkitMaskImage: "radial-gradient(ellipse 60% 50% at 50% 50%, black 30%, transparent 100%)" }}>
        {Array.from({ length: 13 }).map((_, r) => {
          const dir = r % 2 ? 1 : -1;
          const row = [...words.slice(r % 5), ...words, ...words, ...words].join("  ");
          return (
            <div key={r} style={{ whiteSpace: "nowrap", fontFamily: HEAVY, fontWeight: 900, fontSize: 112, color: "transparent", WebkitTextStroke: `2px ${C.line}`, transform: `translateX(${-500 + dir * (f - 90) * 5}px) rotate(-8deg)` }}>
              {row}
            </div>
          );
        })}
      </AbsoluteFill>
      <div style={{ ...abs(560), gap: 16, opacity: 1 - out, transform: `translateY(${-out * 120}px)` }}>
        {q.map((w, i) => {
          const s = sp(100 + i * 3, 11);
          return <span key={i} style={{ ...serif(58, C.ink), display: "inline-block", transform: `translateY(${(1 - s) * 80}px) scale(${s})`, opacity: s }}>{w}</span>;
        })}
      </div>
      {PROBLEMS.map(([word, sub], i) => {
        const t = HITS[i];
        const next = HITS[i + 1] ?? 999;
        if (f < t - 2 || f > next + 8) return null;
        const s = sp(t, 12, 220);
        const shake = f - t < 8 ? Math.sin((f - t) * 2.6) * (8 - (f - t)) * 2.5 : 0;
        const leave = i < 4 ? eio(f, next - 5, next + 4) : 0;
        const isLast = i === 4;
        const dissolve = isLast ? e(f, 250, 258) : 0;
        const side = i % 2 ? 1 : -1;
        return (
          <React.Fragment key={word}>
            <div style={{ ...abs(780), transform: `translateX(${shake}px) scale(${2.4 - 1.4 * s}) rotateX(${leave * 90}deg)`, opacity: Math.min(1, s * 1.5) * (1 - leave) * (1 - dissolve), filter: `blur(${(1 - s) * 16}px)` }}>
              <span style={heavy(word.length > 6 ? 140 : 176, C.tan)}>{word}</span>
            </div>
            <div style={{ ...abs(990), transform: `translateX(${(1 - sp(t + 5, 14)) * 700 * side - leave * 700 * side}px)`, opacity: 1 - dissolve }}>
              <span style={serif(72, C.ink)}>{sub}</span>
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ ...abs(1210), gap: 18, opacity: 1 - out }}>
        {PROBLEMS.map((_, i) => {
          const p = e(f, HITS[i], HITS[i] + 10);
          return <div key={i} style={{ width: 16 + p * 34, height: 16, borderRadius: 8, background: mixColor(p, C.line, C.tan) }} />;
        })}
      </div>
      {/* KAYGI dissolves into particles that gather into one dot */}
      {f >= 250 &&
        Array.from({ length: 46 }).map((_, i) => {
          const sx = 330 + random(`kx${i}`) * 420;
          const sy = 790 + random(`ky${i}`) * 150;
          const spread = e(f, 250, 258);
          const gather = eio(f, 257, 272);
          const a = random(`ka${i}`) * Math.PI * 2;
          const mx = sx + Math.cos(a) * 160 * spread;
          const my = sy + Math.sin(a) * 160 * spread;
          const x = mx + (DOT.x - mx) * gather;
          const y = my + (DOT.y - my) * gather;
          const size = 14 * (1 - gather) + 6;
          return <div key={i} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2, background: C.tan, opacity: f > 274 ? 0 : 1 }} />;
        })}
    </AbsoluteFill>
  );
};

/* ================================ 02 ALONE ================================ */

export const Alone: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSpring();
  if (f < 266 || f > 370) return null;
  const b = lastBeat(f, 30);
  const pulse = 1 + Math.exp(-(f - b) / 4) * 0.5;
  const move = eio(f, 346, 356);
  const dx = DOT.x + (90 - DOT.x) * move;
  const stretch = 1 + Math.sin(move * Math.PI) * 1.6;
  const textOut = e(f, 342, 356);
  const letters = Array.from("Yalnız değilsin.");
  return (
    <AbsoluteFill>
      <Drift color="rgba(207,160,115,.6)" seed="al" count={22} opacity={e(f, 258, 268)} />
      {[271, 284, 299, 314, 344].map((t) => <Ripple key={t} at={t} x={DOT.x} y={DOT.y} color={C.tan} max={420} />)}
      {f >= 270 && f < 358 && (
        <div style={{ position: "absolute", left: dx - 22, top: DOT.y - 22, width: 44, height: 44, borderRadius: 22, background: C.tan, transform: `scale(${move > 0 ? 1 : pulse}) scaleX(${stretch}) scaleY(${1 / Math.sqrt(stretch)})` }} />
      )}
      <div style={{ ...abs(870) }}>
        {letters.map((ch, i) => {
          const s = sp(271 + i * 1.2, 12);
          return <span key={i} style={{ ...serif(124, "white"), display: "inline-block", whiteSpace: "pre", transform: `translateY(${(1 - s) * 90 + textOut * (200 + i * 14)}px) rotate(${textOut * (i % 2 ? 20 : -20)}deg)`, opacity: Math.min(1, s * 1.4) * (1 - textOut) }}>{ch}</span>;
        })}
      </div>
      <div style={{ ...abs(1040), opacity: e(f, 290, 306) * (1 - textOut), transform: `translateY(${(1 - e(f, 290, 306)) * 40}px)` }}>
        <span style={{ fontFamily: SANS, fontSize: 40, color: C.tanLight, letterSpacing: 2 }}>Çocuk ve ebeveyn danışmanlığı</span>
      </div>
    </AbsoluteFill>
  );
};

/* =============================== 03 APPROACH ============================== */

export const Approach: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSpring();
  if (f < 352 || f > 516) return null;
  const word = Array.from("DEĞİŞTİRMEK");
  const head = 90 + eio(f, 389, 401) * 930;
  const whip = eio(f, 494, 512);
  const hl = sp(449, 9, 160);
  const spread = sp(447, 11, 140);
  const alan = Array.from("ALAN AÇMAK");
  return (
    <AbsoluteFill style={{ transform: `translateY(${-whip * H}px)`, filter: whip > 0 && whip < 1 ? `blur(${Math.sin(whip * Math.PI) * 14}px)` : undefined }}>
      <div style={{ position: "absolute", top: 560, left: 70, transform: `translateX(${(1 - sp(362, 13)) * -800}px)` }}>
        <span style={serif(76, C.ink)}>Amaç çocuğu</span>
      </div>
      <div style={{ ...abs(700) }}>
        {word.map((ch, i) => {
          const s = sp(366 + i * 1.5, 10, 200);
          const hitAt = 389 + 12 * ((i + 0.5) / word.length);
          const hit = e(f, hitAt, hitAt + 6);
          const knock = f > hitAt ? Math.sin((f - hitAt) / 2) * Math.exp(-(f - hitAt) / 8) * 14 : 0;
          return (
            <span key={i} style={{ ...heavy(116, mixColor(hit, C.navy, "#BDB6AE")), display: "inline-block", transform: `translateY(${(1 - s) * 400 + hit * 8}px) rotate(${knock + hit * (random(`r${i}`) - 0.5) * 10}deg)`, opacity: Math.min(1, s * 1.5) }}>{ch}</span>
          );
        })}
      </div>
      {f >= 356 && (
        <>
          <div style={{ position: "absolute", left: 90, top: DOT.y - 7, height: 14, borderRadius: 7, width: Math.max(0, head - 90), background: C.tan }} />
          <div style={{ position: "absolute", left: head - 22, top: DOT.y - 22, width: 44, height: 44, borderRadius: 22, background: C.tan }} />
        </>
      )}
      <div style={{ position: "absolute", top: 860, right: 70, transform: `scale(${sp(404, 7, 200)}) rotate(${Math.sin(f / 4) * 3 * Math.exp(-Math.max(0, f - 404) / 30)}deg)` }}>
        <span style={serif(80, C.ink)}>değil.</span>
      </div>
      <div style={{ ...abs(1080), transform: `translateY(${(1 - sp(434, 13)) * 160}px)`, opacity: sp(434, 13) }}>
        <span style={serif(76, C.ink)}>Kendini ifade etmesine</span>
      </div>
      <div style={{ ...abs(1215) }}>
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", inset: "-16px -30px", borderRadius: 22, background: C.tanLight, transform: `scaleX(${hl})` }} />
          <div style={{ position: "relative", display: "flex", gap: (1 - spread) * -40 }}>
            {alan.map((ch, i) => (
              <span key={i} style={{ ...heavy(126, C.tan), display: "inline-block", whiteSpace: "pre", transform: `translateX(${(i - 4.5) * (1 - spread) * -30}px) scale(${0.4 + 0.6 * spread})`, opacity: Math.min(1, spread * 1.5) }}>{ch}</span>
            ))}
          </div>
        </div>
      </div>
      <Burst at={452} x={W / 2} y={1285} colors={[C.tan, C.olive, C.navy]} n={22} power={480} seed="alan" />
    </AbsoluteFill>
  );
};

