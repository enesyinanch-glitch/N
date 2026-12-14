import React from "react";
import { AbsoluteFill, Img, interpolate, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, HEAVY, IN_OUT, OUT, SANS, SCRIPT, SERIF, clamp } from "./theme";
import { Cursor, MaskUp, Rise } from "./parts";
import { center, italic } from "./scenes1";

const Icon: React.FC<{ kind: "cube" | "chat" | "flag"; color: string }> = ({ kind, color }) => (
  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
    {kind === "cube" && <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></>}
    {kind === "chat" && <><path d="M4 5h11v8H8l-4 3z" /><path d="M18 9h2v8l-3-2h-6v-2" /></>}
    {kind === "flag" && <><path d="M5 21V4" /><path d="M5 4h12l-3 4 3 4H5" /></>}
  </svg>
);

/** 05 — three steps as cards that deal in one after another. */
export const How: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cards = [
    { n: "01", t: "Çocukla", s: "Oyun seansları", bg: C.tanLight, ink: C.ink, sub: C.gray, num: C.tan, icon: "cube" as const },
    { n: "02", t: "Seninle", s: "Ebeveyn danışmanlığı", bg: C.tan, ink: C.navy, sub: "#5B4632", num: C.navy, icon: "chat" as const },
    { n: "03", t: "Birlikte", s: "Ortak ilerleyen bir plan", bg: C.olive, ink: "white", sub: "#C9CBB8", num: "white", icon: "flag" as const },
  ];
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column" }}>
      <MaskUp delay={2}><div style={{ ...italic(80), marginBottom: 60 }}>Nasıl çalışıyorum?</div></MaskUp>
      {cards.map((c, i) => {
        const s = spring({ frame: frame - 12 - i * 9, fps, config: { damping: 15, stiffness: 120 } });
        const active = interpolate(frame, [40 + i * 18, 52 + i * 18], [0, 1], clamp);
        return (
          <div key={c.n} style={{ width: 900, height: 190, borderRadius: 30, background: c.bg, marginBottom: 30, display: "flex", alignItems: "center", padding: "0 50px", gap: 36, opacity: s, transform: `translateX(${(1 - s) * 500}px) rotate(${(1 - s) * 6}deg) scale(${1 + active * 0.02 - (active === 1 ? 0.02 : 0)})`, boxShadow: `0 ${10 + active * 10}px 30px rgba(0,0,0,${0.06 + active * 0.04})` }}>
            <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 84, color: c.num }}>{c.n}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: c.ink }}>{c.t}</div>
              <div style={{ fontFamily: SANS, fontSize: 34, color: c.sub, marginTop: 4 }}>{c.s}</div>
            </div>
            <div style={{ transform: `scale(${0.6 + active * 0.4}) rotate(${(1 - active) * -30}deg)`, opacity: 0.4 + active * 0.6 }}>
              <Icon kind={c.icon} color={c.ink} />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ width: 900, borderRadius: 36, background: "white", boxShadow: "0 30px 60px rgba(40,30,20,.12)", overflow: "hidden", ...style }}>{children}</div>
);

const Button: React.FC<{ done: number; idle: string; doneText: string; idleBg: string }> = ({ done, idle, doneText, idleBg }) => (
  <div style={{ position: "relative", height: 96, borderRadius: 48, background: interpolateColors(done, [0, 1], [idleBg, C.olive]), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700, fontSize: 42, color: interpolateColors(done, [0, 1], [C.navy, "white"]), overflow: "hidden" }}>
    <div style={{ position: "absolute", transform: `translateY(${-done * 100}px)` }}>{idle}</div>
    <div style={{ position: "absolute", transform: `translateY(${(1 - done) * 100}px)` }}>{doneText} ✓</div>
  </div>
);

/** 06 — website: URL types itself, page scrolls, location toggles, button gets clicked. */
export const Web: React.FC<{ titleColor?: string }> = ({ titleColor = C.ink }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const url = "psikologesmayinanc.com";
  const typed = url.slice(0, Math.floor(interpolate(frame, [12, 40], [0, url.length], clamp)));
  const cardIn = spring({ frame: frame - 4, fps, config: { damping: 16 } });
  const scroll = interpolate(frame, [48, 70, 88, 108], [0, -560, -560, -1080], { ...clamp, easing: IN_OUT });
  const toggle = interpolate(frame, [112, 122], [0, 1], { ...clamp, easing: IN_OUT });
  const done = interpolate(frame, [131, 140], [0, 1], { ...clamp, easing: OUT });
  const areas = [
    ["Kaygılar", "reel1.png"],
    ["Öfke Nöbetleri", "reel2.png"],
    ["Kardeş Kıskançlığı", "reel3.png"],
    ["Uyum ve Davranış", "portrait.png"],
  ];
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column" }}>
      <MaskUp delay={0}><div style={{ ...italic(76, titleColor), marginBottom: 50 }}>Randevu ve bilgi için</div></MaskUp>
      <div style={{ position: "relative", transform: `translateY(${(1 - cardIn) * 300}px)`, opacity: cardIn }}>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "26px 30px", borderBottom: `10px solid ${C.navy}` }}>
            {[C.tan, C.navy, "#9C9893"].map((c) => <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />)}
            <div style={{ flex: 1, marginLeft: 14, height: 62, borderRadius: 31, background: "#F2ECE4", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 500, fontSize: 34, color: C.ink }}>
              {typed}<span style={{ opacity: frame % 16 < 8 && frame < 46 ? 1 : 0 }}>|</span>
            </div>
          </div>
          <div style={{ height: 780, overflow: "hidden" }}>
            <div style={{ transform: `translateY(${scroll}px)` }}>
              <div style={{ display: "flex", padding: "50px 46px", gap: 30, background: "#FBF8F4", height: 560 }}>
                <div style={{ flex: 1, paddingTop: 30 }}>
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, letterSpacing: 4, color: C.tanText }}>MERHABA, BEN</div>
                  <div style={{ fontFamily: SERIF, fontSize: 60, color: C.navy, lineHeight: 1.1, margin: "16px 0" }}>Psikolog<br />Esma Yinanç</div>
                  <div style={{ fontFamily: SANS, fontSize: 34, color: C.gray }}>Çocuk Psikoloğu</div>
                  <div style={{ display: "inline-block", marginTop: 34, padding: "18px 40px", borderRadius: 40, background: C.olive, color: "white", fontFamily: SANS, fontWeight: 700, fontSize: 34 }}>Hakkımda</div>
                </div>
                <Img src={staticFile("esma/portrait.png")} style={{ width: 330, height: 420, objectFit: "cover", borderRadius: 24 }} />
              </div>
              <div style={{ padding: "40px 46px", height: 520 }}>
                <div style={{ fontFamily: SERIF, fontSize: 52, color: C.navy, textAlign: "center", marginBottom: 30 }}>Uzmanlık Alanlarımız</div>
                {areas.map(([t, img], i) => (
                  <div key={t} style={{ display: "flex", alignItems: "center", gap: 26, padding: "14px 0", borderBottom: i < 3 ? `2px solid #F0EAE2` : "none" }}>
                    <Img src={staticFile(`esma/${img}`)} style={{ width: 76, height: 76, borderRadius: 16, objectFit: "cover" }} />
                    <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 38, color: C.ink }}>{t}</div>
                  </div>
                ))}
              </div>
              <div style={{ padding: "50px 46px", background: C.tanLight, height: 800 }}>
                <div style={{ fontFamily: SERIF, fontSize: 56, color: C.navy, marginBottom: 36 }}>İletişime Geç</div>
                <div style={{ position: "relative", display: "flex", height: 92, borderRadius: 46, background: "white", padding: 8 }}>
                  <div style={{ position: "absolute", top: 8, left: 8, width: "calc(50% - 8px)", height: 76, borderRadius: 38, background: C.navy, transform: `translateX(${toggle * 100}%)` }} />
                  {["Kadıköy", "Online"].map((t, i) => (
                    <div key={t} style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 600, fontSize: 36, color: interpolateColors(i === 0 ? 1 - toggle : toggle, [0, 1], [C.ink, "white"]) }}>{t}</div>
                  ))}
                </div>
                <div style={{ marginTop: 36 }}>
                  <Button done={done} idle="Randevu Al" doneText="Randevu Al" idleBg={C.tan} />
                </div>
              </div>
            </div>
          </div>
        </Card>
        <Cursor clickAt={132} path={[{ f: 96, x: 860, y: 900 }, { f: 110, x: 650, y: 322 }, { f: 117, x: 650, y: 322 }, { f: 128, x: 450, y: 456 }]} />
      </div>
    </AbsoluteFill>
  );
};

/** 07 — Instagram profile; Follow gets clicked, reels pop in. */
export const Insta: React.FC<{ titleColor?: string }> = ({ titleColor = C.ink }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame: frame - 2, fps, config: { damping: 16 } });
  const done = interpolate(frame, [62, 72], [0, 1], { ...clamp, easing: OUT });
  const ring = interpolate(frame, [10, 40], [0, 360], { ...clamp, easing: OUT });
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column" }}>
      <MaskUp delay={0}><div style={{ ...italic(80, titleColor), marginBottom: 50 }}>Instagram'da</div></MaskUp>
      <div style={{ position: "relative", transform: `translateY(${(1 - cardIn) * 300}px) scale(${0.9 + cardIn * 0.1})`, opacity: cardIn }}>
        <Card style={{ padding: 44 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <div style={{ position: "relative", width: 160, height: 160 }}>
              <svg width="160" height="160" style={{ position: "absolute", transform: "rotate(-90deg)" }}>
                <circle cx="80" cy="80" r="74" stroke={C.tan} strokeWidth="6" fill="none" strokeDasharray={`${(ring / 360) * 465} 465`} strokeLinecap="round" />
              </svg>
              <Img src={staticFile("esma/avatar.png")} style={{ position: "absolute", left: 14, top: 14, width: 132, height: 132, borderRadius: 66, objectFit: "cover" }} />
            </div>
            <div>
              <Rise delay={10} dist={20}><div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 48, color: C.navy }}>@psikologesmayinanc</div></Rise>
              <Rise delay={14} dist={20}><div style={{ fontFamily: SANS, fontSize: 36, color: C.gray, marginTop: 4 }}>Psikolog Esma Yinanç</div></Rise>
            </div>
          </div>
          <Rise delay={18} dist={20}><div style={{ ...italic(48), marginTop: 34 }}>Çocuğunuzu anlamakta<br />zorlanıyor musunuz?</div></Rise>
          <Rise delay={22} dist={20}><div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 34, color: C.ink, margin: "14px 0 30px" }}>Türkçe & Azerbaycanca oyun danışmanlığı</div></Rise>
          <Button done={done} idle="Takip et" doneText="Takiptesin" idleBg={C.tan} />
          <div style={{ display: "flex", gap: 16, marginTop: 26 }}>
            {[1, 2, 3].map((n, i) => {
              const s = spring({ frame: frame - 26 - i * 5, fps, config: { damping: 13 } });
              return (
                <div key={n} style={{ position: "relative", flex: 1, height: 330, borderRadius: 18, overflow: "hidden", transform: `scale(${s})`, opacity: s }}>
                  <Img src={staticFile(`esma/reel${n}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <svg width="40" height="40" viewBox="0 0 24 24" style={{ position: "absolute", right: 12, top: 12 }}><path d="M7 4l13 8-13 8z" fill="white" /></svg>
                </div>
              );
            })}
          </div>
        </Card>
        <Cursor clickAt={62} path={[{ f: 36, x: 820, y: 760 }, { f: 58, x: 450, y: 488 }]} />
      </div>
    </AbsoluteFill>
  );
};

/** 08 — signature lockup; the dot lands as the full stop of "Birlikte anlayalım." */
export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sig = interpolate(frame, [14, 46], [0, 100], { ...clamp, easing: IN_OUT });
  const line = interpolate(frame, [44, 70], [0, 1], { ...clamp, easing: OUT });
  const dot = spring({ frame: frame - 68, fps, config: { damping: 9, stiffness: 130 } });
  const esma = Array.from("ESMA");
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column" }}>
      <div style={{ position: "relative", width: 900, height: 330 }}>
        <div style={{ position: "absolute", left: 40, top: 130, display: "flex", gap: 34 }}>
          {esma.map((ch, i) => (
            <Rise key={i} delay={4 + i * 3} dist={30}><span style={{ fontFamily: SANS, fontWeight: 400, fontSize: 74, color: C.ink }}>{ch}</span></Rise>
          ))}
        </div>
        <div style={{ position: "absolute", left: 370, top: 20, fontFamily: SCRIPT, fontSize: 230, color: C.ink, clipPath: `inset(-40% ${100 - sig}% -40% -10%)`, whiteSpace: "nowrap" }}>Yinanç</div>
        <Rise delay={40} dist={20} style={{ position: "absolute", right: 40, top: 300 }}>
          <span style={{ fontFamily: SANS, fontStyle: "italic", fontSize: 28, letterSpacing: 12, color: C.ink }}>PSİKOLOG</span>
        </Rise>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", marginTop: 90 }}>
        <MaskUp delay={50}><span style={italic(100)}>Birlikte anlayalım</span></MaskUp>
        <div style={{ width: 22, height: 22, borderRadius: 11, background: C.tan, marginLeft: 6, transform: `translateY(${(1 - dot) * -400}px)`, opacity: dot > 0.01 ? 1 : 0 }} />
      </div>
      <div style={{ width: 700 * line, height: 2, background: C.line, margin: "50px 0" }} />
      <Rise delay={76}><div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: C.tanText, textAlign: "center" }}>psikologesmayinanc.com</div></Rise>
      <Rise delay={82}><div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: C.navy, textAlign: "center", marginTop: 14 }}>@psikologesmayinanc</div></Rise>
      <Rise delay={88}><div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 40, color: C.gray, textAlign: "center", marginTop: 14 }}>Şişli · Kadıköy · Online</div></Rise>
    </AbsoluteFill>
  );
};
