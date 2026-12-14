import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, HEAVY, OUT, IN_OUT, SANS, SERIF, clamp } from "./theme";
import { Letters, MaskUp, Rise } from "./parts";

const center: React.CSSProperties = { justifyContent: "center", alignItems: "center", padding: "0 70px" };
const italic = (size: number, color: string = C.ink): React.CSSProperties => ({ fontFamily: SERIF, fontStyle: "italic", fontSize: size, color, lineHeight: 1.2 });
const heavy = (size: number, color: string): React.CSSProperties => ({ fontFamily: HEAVY, fontWeight: 900, fontSize: size, color, letterSpacing: -2, lineHeight: 1 });

/** 01 — "Çocuğun için PSİKOLOG mu arıyorsun?" */
export const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const line = interpolate(frame, [0, 26], [0, 940], { ...clamp, easing: OUT });
  const small: React.CSSProperties = { fontFamily: SANS, fontWeight: 600, fontSize: 23, letterSpacing: 3, color: C.navy, whiteSpace: "nowrap" };
  return (
    <AbsoluteFill style={{ padding: "0 70px" }}>
      <div style={{ position: "absolute", top: 330, left: 70, right: 70 }}>
        <Rise delay={6} dist={20}>
          <div style={{ display: "flex", justifyContent: "space-between", ...small }}>
            <span>ÇOCUK & EBEVEYN DANIŞMANLIĞI</span>
            <span>ŞİŞLİ · KADIKÖY · ONLINE</span>
          </div>
        </Rise>
        <div style={{ height: 3, width: line, background: C.navy, marginTop: 22, opacity: 0.8 }} />
      </div>
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 70px" }}>
        <MaskUp delay={10}><div style={italic(96, "white")}>Çocuğun için</div></MaskUp>
        <Letters text="PSİKOLOG" delay={18} stagger={2} style={{ ...heavy(166, C.navy), justifyContent: "flex-start", margin: "10px 0 6px" }} />
        <MaskUp delay={36} style={{ textAlign: "right" }}><div style={italic(96, "white")}>mu arıyorsun?</div></MaskUp>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const PROBLEMS = [
  ["ÖFKE", "Öfke nöbetleri"],
  ["KORKU", "Gece korkuları"],
  ["UYUM", "Okula uyum zorluğu"],
  ["KISKANÇLIK", "Kardeş kıskançlığı"],
  ["KAYGI", "Ayrılma kaygısı"],
];

/** Outlined word wall that drifts sideways behind the problem words. */
const WordWall: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 20], [0, 1], clamp);
  const words = PROBLEMS.map((p) => p[0]);
  return (
    <AbsoluteFill style={{ opacity: o * 0.5, justifyContent: "center", gap: 18, overflow: "hidden", WebkitMaskImage: "radial-gradient(ellipse 50% 45% at 50% 50%, black 40%, transparent 100%)" }}>
      {Array.from({ length: 12 }).map((_, r) => {
        const row = [...words.slice(r % 5), ...words, ...words, ...words].join("   ");
        const dir = r % 2 ? 1 : -1;
        return (
          <div key={r} style={{ whiteSpace: "nowrap", fontFamily: HEAVY, fontWeight: 900, fontSize: 104, color: "transparent", WebkitTextStroke: `2px ${C.line}`, transform: `translateX(${-400 + dir * frame * 2.2}px)` }}>
            {row}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** 01 — five problems roll through a slot, one per beat. */
export const Problems: React.FC = () => {
  const frame = useCurrentFrame();
  const STEP = 33;
  const START = 10;
  return (
    <AbsoluteFill>
      <WordWall />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 40% at 50% 50%, ${C.cream} 30%, transparent 75%)` }} />
      <AbsoluteFill style={{ ...center, flexDirection: "column" }}>
        <Rise delay={2}><div style={{ ...italic(58), marginBottom: 60, whiteSpace: "nowrap" }}>Çocuğunda bunlardan biri var mı?</div></Rise>
        <div style={{ position: "relative", height: 330, width: "100%" }}>
          {PROBLEMS.map(([word, sub], i) => {
            const t0 = START + i * STEP;
            const isLast = i === PROBLEMS.length - 1;
            const inP = interpolate(frame, [t0, t0 + 14], [0, 1], { ...clamp, easing: OUT });
            const outP = isLast ? 0 : interpolate(frame, [t0 + STEP - 6, t0 + STEP + 8], [0, 1], { ...clamp, easing: IN_OUT });
            if (inP === 0 || outP === 1) return null;
            const y = (1 - inP) * 120 - outP * 120;
            const op = inP * (1 - outP);
            const bl = (1 - inP) * 14 + outP * 14;
            return (
              <div key={word} style={{ position: "absolute", inset: 0, textAlign: "center", opacity: op, transform: `translateY(${y}px)`, filter: `blur(${bl}px)` }}>
                <div style={heavy(word.length > 6 ? 140 : 170, C.tan)}>{word}</div>
                <div style={{ ...italic(72), marginTop: 40 }}>{sub}</div>
              </div>
            );
          })}
        </div>
        <Counter frame={frame} start={START} step={STEP} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Five little pips under the slot that fill as each problem shows. */
const Counter: React.FC<{ frame: number; start: number; step: number }> = ({ frame, start, step }) => (
  <div style={{ display: "flex", gap: 18, marginTop: 70 }}>
    {PROBLEMS.map((_, i) => {
      const p = interpolate(frame, [start + i * step, start + i * step + 10], [0, 1], clamp);
      return <div key={i} style={{ width: 16 + p * 34, height: 16, borderRadius: 8, background: interpolateColors(p, [0, 1], [C.line, C.tan]) }} />;
    })}
  </div>
);

/** 02 — a dot falls in, then "Yalnız değilsin." */
export const Alone: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drop = spring({ frame: frame - 2, fps, config: { damping: 9, stiffness: 120 } });
  const pulse = 1 + 0.6 * interpolate(frame, [22, 40], [1, 0], clamp) * Math.max(0, Math.sin((frame - 22) / 3));
  const words = ["Yalnız", "değilsin."];
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column" }}>
      <div style={{ width: 34, height: 34, borderRadius: 17, background: C.tan, transform: `translateY(${(1 - drop) * -500}px) scale(${pulse})`, marginBottom: 70 }} />
      <div style={{ display: "flex", gap: 28 }}>
        {words.map((w, i) => (
          <Rise key={w} delay={18 + i * 7}><span style={italic(124)}>{w}</span></Rise>
        ))}
      </div>
      <Rise delay={36}><div style={{ fontFamily: SANS, fontSize: 40, color: C.gray, marginTop: 30 }}>Çocuk ve ebeveyn danışmanlığı</div></Rise>
    </AbsoluteFill>
  );
};

/** 03 — "Amaç çocuğu DEĞİŞTİRMEK değil. Kendini ifade etmesine ALAN AÇMAK" */
export const Approach: React.FC = () => {
  const frame = useCurrentFrame();
  const strike = interpolate(frame, [34, 52], [0, 1], { ...clamp, easing: IN_OUT });
  const wordColor = interpolateColors(strike, [0, 1], [C.navy, "#B9B3AC"]);
  const hl = interpolate(frame, [86, 104], [0, 1], { ...clamp, easing: OUT });
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column", alignItems: "stretch" }}>
      <MaskUp delay={2}><div style={italic(76)}>Amaç çocuğu</div></MaskUp>
      <div style={{ position: "relative", margin: "18px 0 10px", alignSelf: "center" }}>
        <Letters text="DEĞİŞTİRMEK" delay={10} stagger={2} style={heavy(116, wordColor)} />
        <div style={{ position: "absolute", left: -10, top: "52%", height: 12, borderRadius: 6, width: `calc(${strike * 100}% + 20px)`, background: C.tan, opacity: strike > 0 ? 1 : 0 }} />
        <div style={{ position: "absolute", left: `calc(${strike * 100}% - 4px)`, top: "calc(52% - 11px)", width: 34, height: 34, borderRadius: 17, background: C.tan, opacity: strike > 0 ? 1 : 0 }} />
      </div>
      <Rise delay={50} style={{ textAlign: "right" }}><div style={italic(76)}>değil.</div></Rise>
      <div style={{ height: 120 }} />
      <MaskUp delay={70}><div style={italic(76)}>Kendini ifade etmesine</div></MaskUp>
      <div style={{ position: "relative", marginTop: 24, alignSelf: "center" }}>
        <div style={{ position: "absolute", inset: "-12px -26px", borderRadius: 20, background: C.tanLight, transform: `scaleX(${hl})`, transformOrigin: "left" }} />
        <Letters text="ALAN AÇMAK" delay={80} stagger={2} style={{ ...heavy(140, C.tan), position: "relative" }} />
      </div>
    </AbsoluteFill>
  );
};

/** Little line icons for the toy blocks. */
const Glyph: React.FC<{ kind: "o" | "s" | "t"; color: string }> = ({ kind, color }) => (
  <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2">
    {kind === "o" && <circle cx="12" cy="12" r="7" />}
    {kind === "s" && <rect x="5" y="5" width="14" height="14" rx="1" />}
    {kind === "t" && <path d="M12 4l8 15H4z" strokeLinejoin="round" />}
  </svg>
);

/** 04 — "Her çocuk anlatacak bir hikaye taşır; OYUN DİLİYLE kendini ifade eder." */
export const Play: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const blocks: { c: string; g: "o" | "s" | "t"; ink: string }[] = [
    { c: C.olive, g: "o", ink: "white" },
    { c: C.tan, g: "t", ink: "white" },
    { c: C.tanLight, g: "s", ink: C.tan },
    { c: C.olive, g: "o", ink: "white" },
  ];
  const ground = interpolate(frame, [30, 56], [0, 1], { ...clamp, easing: OUT });
  const ballIn = spring({ frame: frame - 62, fps, config: { damping: 16 } });
  const topIn = spring({ frame: frame - 70, fps, config: { damping: 12 } });
  const wobble = Math.sin(frame / 4) * 8 * interpolate(frame, [70, 150], [1, 0.4], clamp);
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column" }}>
      <Rise delay={2}><div style={{ ...italic(72), textAlign: "center" }}>Her çocuk anlatacak<br />bir hikaye taşır;</div></Rise>
      <Letters text="OYUN DİLİYLE" delay={14} stagger={2} style={{ ...heavy(124, C.tan), marginTop: 26 }} />
      <div style={{ position: "relative", width: 860, height: 470, marginTop: 30 }}>
        {blocks.map((b, i) => {
          const s = spring({ frame: frame - 32 - i * 7, fps, config: { damping: 11, stiffness: 150 } });
          return (
            <div key={i} style={{ position: "absolute", left: 210, bottom: 8 + i * 102, width: 100, height: 100, borderRadius: 14, background: b.c, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${(1 - s) * -700}px) rotate(${(1 - s) * 30 + (i % 2 ? 2 : -2)}deg)`, opacity: s > 0.01 ? 1 : 0, boxShadow: "0 10px 20px rgba(0,0,0,.08)" }}>
              <Glyph kind={b.g} color={b.ink} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 420, bottom: 8, width: 66, height: 66, borderRadius: 33, background: `radial-gradient(circle at 35% 35%, #E6B98C, ${C.tan} 60%, #A8743F)`, transform: `translateX(${(1 - ballIn) * 500}px) rotate(${(1 - ballIn) * 360}deg)` }} />
        <div style={{ position: "absolute", left: 540, bottom: 8, transformOrigin: "50% 100%", transform: `scale(${topIn}) rotate(${wobble}deg)` }}>
          <svg width="150" height="170" viewBox="0 0 150 170">
            <rect x="69" y="0" width="12" height="40" rx="6" fill={C.navy} />
            <path d="M5 70 Q75 20 145 70 Q120 120 75 168 Q30 120 5 70Z" fill={C.tan} />
            <path d="M5 70 Q75 20 145 70 L145 84 Q75 40 5 84Z" fill={C.navy} opacity=".85" />
            {[0, 1].map((k) => {
              const x = 20 + ((frame * 4 + k * 60) % 120);
              return <rect key={k} x={x} y="92" width="14" height="22" rx="4" fill={C.tanLight} opacity=".8" />;
            })}
          </svg>
        </div>
        <div style={{ position: "absolute", left: 0, bottom: 0, height: 4, borderRadius: 2, width: 860 * ground, background: C.line }} />
      </div>
      <Rise delay={84}><div style={{ ...italic(72), marginTop: 30 }}>kendini ifade eder.</div></Rise>
    </AbsoluteFill>
  );
};

export { italic, heavy, center };
