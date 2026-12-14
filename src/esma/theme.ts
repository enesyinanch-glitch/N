import { Easing, cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { FONT_FACES } from "./fontfaces";

// Fonts are bundled in /public/fonts so rendering never depends on the network.
if (typeof document !== "undefined") {
  const handle = delayRender("Loading fonts");
  Promise.all(
    FONT_FACES.map((f) =>
      new FontFace(f.family, `url(${staticFile(f.file)}) format("woff2")`, { style: f.style, weight: f.weight, unicodeRange: f.range })
        .load()
        .then((face) => document.fonts.add(face)),
    ),
  )
    .then(() => continueRender(handle))
    .catch((err) => cancelRender(err));
}

export const SERIF = "Lora";
export const HEAVY = "Archivo";
export const SANS = "Inter";
export const SCRIPT = "'Mrs Saint Delafield'";

export const C = {
  tan: "#CFA073",
  tanLight: "#EEDCC7",
  tanText: "#A8743F",
  navy: "#1E2A33",
  olive: "#4A4F38",
  cream: "#F7F3EE",
  sage: "#ECEBE3",
  ink: "#2B2B2B",
  gray: "#6E6A66",
  line: "#D9D2C9",
};

export const FPS = 30;

/** Scene boundaries in frames (same beats as the original 40 s cut). */
export const SCENES = [
  { id: "title", start: 0, end: 100, label: "ESMA YİNANÇ", n: "01" },
  { id: "problems", start: 100, end: 270, label: "ESMA YİNANÇ", n: "01" },
  { id: "alone", start: 270, end: 360, label: "ESMA YİNANÇ", n: "02" },
  { id: "approach", start: 360, end: 510, label: "YAKLAŞIMIM", n: "03" },
  { id: "play", start: 510, end: 660, label: "OYUN DANIŞMANLIĞI", n: "04" },
  { id: "how", start: 660, end: 780, label: "NASIL ÇALIŞIYORUM", n: "05" },
  { id: "web", start: 780, end: 930, label: "WEB SİTESİ", n: "06" },
  { id: "insta", start: 930, end: 1050, label: "INSTAGRAM", n: "07" },
  { id: "outro", start: 1050, end: 1200, label: "ÇOCUK & EBEVEYN", n: "08" },
] as const;

export const TOTAL = 1200;
/** How long a scene keeps playing its exit after the next one has started. */
export const OVERLAP = 14;

export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
