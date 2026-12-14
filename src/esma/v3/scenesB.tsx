import React from "react";
import { AbsoluteFill, Sequence, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, HEAVY, SANS, SERIF } from "../theme";
import { Burst, Drift, Glyph, H, Ripple, W, e, eio } from "./kit";
import { Insta, Outro, Web } from "../scenes2";

const serif = (size: number, color: string): React.CSSProperties => ({ fontFamily: SERIF, fontStyle: "italic", fontSize: size, color, lineHeight: 1.15, whiteSpace: "nowrap" });
const heavy = (size: number, color: string): React.CSSProperties => ({ fontFamily: HEAVY, fontWeight: 900, fontSize: size, color, letterSpacing: -2, lineHeight: 1 });
const abs = (top: number): React.CSSProperties => ({ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const useSpring = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (delay: number, damping = 10, stiffness = 170) => spring({ frame: frame - delay, fps, config: { damping, stiffness } });
};

/* ================================= 04 PLAY ================================= */

const GROUND = 1360;
const TOP = { x: 770, y: GROUND - 90 };

export const Play: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSpring();
  if (f < 492 || f > 664) return null;
  const whip = eio(f, 494, 512);
  const fade = 1 - e(f, 636, 648);
  const zoom = Math.pow(e(f, 640, 660, (t) => t * t), 1) ;
  const word = Array.from("OYUN DİLİYLE");
  const blocks = [
    { c: C.olive, g: 0, ink: "white" },
    { c: C.tan, g: 2, ink: "white" },
    { c: "white", g: 1, ink: C.tan },
    { c: C.navy, g: 0, ink: "white" },
  ];
  const ballX = lerp(1250, 520, e(f, 572, 592));
  const bt = Math.max(0, f - 592);
  const hop = f > 592 ? Math.abs(Math.sin((Math.PI * bt) / 15)) : 0;
  const squash = f > 592 ? Math.max(0, 1 - hop * 6) * 0.3 : 0;
  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - whip) * H}px)`, filter: whip > 0 && whip < 1 ? `blur(${Math.sin(whip * Math.PI) * 14}px)` : undefined }}>
      <AbsoluteFill style={{ opacity: fade }}>
        <Drift color={C.tan} seed="pl" count={12} opacity={0.35} />
        {Array.from({ length: 9 }).map((_, i) => {
          const x = 80 + random(`sx${i}`) * 920;
          const y = 260 + random(`sy${i}`) * 1300;
          const tw = Math.exp(-(((f - 509 - i * 5) % 15) + 15) % 15 / 4);
          return <div key={i} style={{ position: "absolute", left: x, top: y, transform: `scale(${0.4 + tw}) rotate(45deg)`, width: 18, height: 18, background: C.tan, opacity: 0.5 }} />;
        })}
        <div style={{ ...abs(380), flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - sp(512, 13)) * 120}px)`, opacity: sp(512, 13) }}>
          <span style={serif(70, C.ink)}>Her çocuk anlatacak</span>
          <span style={serif(70, C.ink)}>bir hikaye taşır;</span>
        </div>
        <div style={{ ...abs(600) }}>
          {word.map((ch, i) => {
            const s = sp(516 + i * 2, 6, 150);
            const wave = f > 560 ? Math.sin((f - 560) / 5 - i * 0.6) * 10 : 0;
            return <span key={i} style={{ ...heavy(124, C.tan), display: "inline-block", whiteSpace: "pre", opacity: f < 516 + i * 2 ? 0 : 1, transform: `translateY(${(1 - s) * -800 + wave}px) rotate(${f > 560 ? Math.sin((f - 560) / 7 - i) * 4 : 0}deg)` }}>{ch}</span>;
          })}
        </div>
        <div style={{ position: "absolute", left: 120, top: GROUND, height: 6, borderRadius: 3, width: e(f, 518, 540) * 840, background: C.tan, opacity: 0.5 }} />
        {blocks.map((b, i) => {
          const land = 524 + i * 15;
          const s = sp(land - 8, 11, 200);
          const sq = f > land ? Math.exp(-(f - land) / 4) * 0.18 : 0;
          return (
            <div key={i} style={{ position: "absolute", left: 220, top: GROUND - 112 * (i + 1), width: 108, height: 108, borderRadius: 16, background: b.c, display: "flex", alignItems: "center", justifyContent: "center", transformOrigin: "50% 100%", transform: `translateY(${(1 - s) * -1400}px) rotate(${(1 - s) * 50 + Math.sin(f / 10 + i) * 2}deg) scaleY(${1 - sq}) scaleX(${1 + sq})`, boxShadow: "0 8px 16px rgba(0,0,0,.08)" }}>
              <Glyph kind={b.g} size={58} color={b.ink} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: ballX - 44, top: GROUND - 88 - hop * 150, width: 88, height: 88, borderRadius: 44, background: `radial-gradient(circle at 35% 35%, #F0C9A0, ${C.tan} 55%, #A8743F)`, transformOrigin: "50% 100%", transform: `rotate(${-ballX}deg) scaleY(${1 - squash}) scaleX(${1 + squash})` }} />
        <div style={{ ...abs(1430), transform: `translateY(${(1 - sp(599, 12)) * 120}px)`, opacity: sp(599, 12) }}>
          <span style={serif(74, C.ink)}>kendini ifade eder.</span>
        </div>
      </AbsoluteFill>
      {/* spinning top: at the end it rushes into the lens and its colour becomes the next scene */}
      <div style={{ position: "absolute", left: TOP.x - 85, top: TOP.y - 95, width: 170, height: 190, transformOrigin: "50% 55%", transform: `scale(${sp(584, 9) * (1 + zoom * 30)}) rotate(${Math.sin(f / 3.5) * 9 * (1 - zoom) + zoom * 200}deg)` }}>
        <svg width="170" height="190" viewBox="0 0 170 190">
          <rect x="79" y="0" width="12" height="44" rx="6" fill={C.navy} />
          <path d="M6 80 Q85 26 164 80 Q138 134 85 188 Q32 134 6 80Z" fill={C.tan} />
          <path d="M6 80 Q85 26 164 80 L164 96 Q85 44 6 96Z" fill={C.navy} />
          {[0, 1, 2].map((k) => {
            const x = 14 + ((f * 7 + k * 50) % 150);
            return <rect key={k} x={x} y="104" width="16" height="22" rx="5" fill="white" opacity={0.7 * (1 - zoom)} />;
          })}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/* ================================= 05 HOW ================================== */

const Icon: React.FC<{ kind: number; color: string }> = ({ kind, color }) => (
  <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
    {kind === 0 && <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></>}
    {kind === 1 && <><path d="M4 5h11v8H8l-4 3z" /><path d="M18 9h2v8l-3-2h-6v-2" /></>}
    {kind === 2 && <><path d="M5 21V4" /><path d="M5 4h12l-3 4 3 4H5" /></>}
  </svg>
);

export const How: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSpring();
  if (f < 655 || f > 782) return null;
  const cards = [
    { n: "01", t: "Çocukla", s: "Oyun seansları", bg: C.tanLight, ink: C.ink, sub: C.gray, num: C.tan, top: 600 },
    { n: "02", t: "Seninle", s: "Ebeveyn danışmanlığı", bg: C.tan, ink: C.navy, sub: "#5B4632", num: C.navy, top: 830 },
    { n: "03", t: "Birlikte", s: "Ortak ilerleyen bir plan", bg: C.olive, ink: "white", sub: "#C9CBB8", num: "white", top: 1060 },
  ];
  const away = eio(f, 756, 768);
  const grow = eio(f, 760, 776);
  const titleS = sp(676, 9);
  return (
    <AbsoluteFill>
      <div style={{ ...abs(440), transform: `translateY(${(1 - titleS) * -500 - away * 600}px) rotate(${(1 - titleS) * -10}deg)` }}>
        <span style={serif(80, C.ink)}>Nasıl çalışıyorum?</span>
      </div>
      {cards.map((c, i) => {
        let x = 90, y = c.top, w = 900, h = 190, r = 30, rot = 0;
        let content = e(f, 684 + i * 4, 696 + i * 4);
        if (i === 1) {
          const m = sp(660, 15, 140);
          x = lerp(-60, 90, m); y = lerp(-60, c.top, m); w = lerp(1200, 900, m); h = lerp(2040, 190, m); r = lerp(0, 30, m);
          x += away * 1300; rot = away * 25;
        } else {
          const s = sp(i === 0 ? 672 : 680, 12, 150);
          const dir = i === 0 ? -1 : 1;
          x += (1 - s) * 1200 * dir; rot = (1 - s) * 30 * dir;
          if (i === 0) { x -= away * 1300; rot -= away * 25; }
        }
        if (i === 2) {
          x = lerp(x, -60, grow); y = lerp(y, -60, grow); w = lerp(w, 1200, grow); h = lerp(h, 2040, grow); r = lerp(r, 0, grow);
          content *= 1 - e(f, 758, 764);
        }
        const float = Math.sin(f / 13 + i * 1.7) * 7 * (1 - grow);
        const beat = 704 + i * 15;
        const pulse = 1 + (f > beat ? Math.exp(-(f - beat) / 5) * 0.06 : 0);
        return (
          <div key={c.n} style={{ position: "absolute", left: x, top: y + float, width: w, height: h, borderRadius: r, background: c.bg, transform: `rotate(${rot + Math.sin(f / 19 + i) * 0.8 * (1 - grow)}deg) scale(${pulse})`, boxShadow: `0 14px 30px rgba(0,0,0,${0.08 * (1 - grow)})`, display: "flex", alignItems: "center", padding: "0 50px", gap: 36, overflow: "hidden" }}>
            <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 84, color: c.num, opacity: content, transform: `scale(${0.5 + content * 0.5})` }}>{c.n}</div>
            <div style={{ flex: 1, opacity: content, transform: `translateX(${(1 - content) * 60}px)` }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: c.ink }}>{c.t}</div>
              <div style={{ fontFamily: SANS, fontSize: 34, color: c.sub, marginTop: 4 }}>{c.s}</div>
            </div>
            <div style={{ opacity: content, transform: `rotate(${(1 - content) * -90 + Math.sin(f / 8 + i) * 8}deg)` }}><Icon kind={i} color={c.ink} /></div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ============================ 06–07 WEB + INSTAGRAM ============================ */

export const WebWrap: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 778 || f > 924) return null;
  const tilt = 1 - e(f, 780, 800);
  const flip = eio(f, 910, 922);
  return (
    <AbsoluteFill style={{ perspective: 2200 }}>
      <Drift color="rgba(255,255,255,.35)" seed="web" count={12} />
      <AbsoluteFill style={{ transform: `rotateX(${tilt * 35}deg) rotateY(${Math.sin(f / 24) * 4 * (1 - flip) + flip * 90}deg) scale(${0.85 + 0.15 * (1 - tilt)})` }}>
        <Sequence from={780} layout="none">
          <Web titleColor="white" />
        </Sequence>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const InstaWrap: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 920 || f > 1056) return null;
  const flip = 1 - eio(f, 922, 936);
  const shrink = eio(f, 1028, 1042);
  const iris = eio(f, 1034, 1050);
  return (
    <AbsoluteFill style={{ perspective: 2200 }}>
      <Drift color="rgba(255,255,255,.45)" seed="ig" count={12} />
      <AbsoluteFill style={{ transform: `rotateY(${-flip * 90 + Math.sin(f / 22) * 4}deg) scale(${1 - shrink * 0.12})` }}>
        <Sequence from={922} layout="none">
          <Insta titleColor={C.navy} />
        </Sequence>
        <Burst at={984} x={W / 2} y={1052} colors={[C.olive, "white", C.navy, C.tan]} n={24} power={420} seed="follow" />
        <Ripple at={984} x={W / 2} y={1052} color="white" max={520} />
      </AbsoluteFill>
      {iris > 0 && <div style={{ position: "absolute", left: 214 - iris * 2300, top: 690 - iris * 2300, width: iris * 4600, height: iris * 4600, borderRadius: "50%", background: C.cream }} />}
    </AbsoluteFill>
  );
};

/* ================================= 08 OUTRO ================================ */

export const OutroWrap: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSpring();
  if (f < 1036) return null;
  const cx = 540;
  const cy = 700;
  return (
    <AbsoluteFill>
      {[{ r: 330, c: C.tan, d: 1 }, { r: 430, c: C.olive, d: -1 }, { r: 540, c: C.navy, d: 1 }].map((ring, i) => {
        const s = sp(1040 + i * 4, 12, 120);
        return (
          <svg key={i} width={ring.r * 2 + 20} height={ring.r * 2 + 20} style={{ position: "absolute", left: cx - ring.r - 10, top: cy - ring.r - 10, transform: `scale(${s}) rotate(${(f - 1050) * 0.6 * ring.d}deg)`, opacity: 0.35 }}>
            <circle cx={ring.r + 10} cy={ring.r + 10} r={ring.r} fill="none" stroke={ring.c} strokeWidth={4} strokeDasharray={i === 1 ? "2 22" : "60 30"} strokeLinecap="round" />
          </svg>
        );
      })}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 + (f - 1050) * 0.012 * (i % 2 ? 1 : -1);
        const rad = 470 + (i % 3) * 60;
        const s = sp(1046 + i * 2, 10);
        return (
          <div key={i} style={{ position: "absolute", left: cx + Math.cos(a) * rad * s - 14, top: cy + Math.sin(a) * rad * s - 14, transform: `rotate(${f * 4 + i * 30}deg) scale(${s})` }}>
            <Glyph kind={i % 4} size={28} color={[C.tan, C.olive, C.navy][i % 3]} fill={i % 2 === 0} />
          </div>
        );
      })}
      {[1049, 1064, 1094, 1124, 1154, 1184].map((t) => <Ripple key={t} at={t} x={cx} y={cy} color={C.tan} max={620} width={4} dur={26} />)}
      <Burst at={1052} x={cx} y={cy} colors={[C.tan, C.olive, C.navy]} n={26} power={560} seed="out" />
      <Sequence from={1040} layout="none">
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
