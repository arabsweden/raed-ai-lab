import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/cairo/arabic-700.css";
import "@fontsource/cairo/arabic-900.css";
import "@fontsource/cairo/latin-900.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/inter/latin-800.css";
import "@fontsource/inter/latin-ext-400.css";
import "@fontsource/inter/latin-ext-700.css";
import "@fontsource/inter/latin-ext-800.css";
import "@fontsource/lalezar/arabic-400.css";
import "@fontsource/reem-kufi/arabic-700.css";
import "@fontsource/el-messiri/arabic-700.css";
import "@fontsource/changa/arabic-800.css";
import "@fontsource/tajawal/arabic-900.css";

export const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const FADE = 12;

type Move = "in" | "out" | "left" | "right";
// kind: clip = Flow video, image = still (archive), wait = clip not received yet
type Shot = { id: string; kind: "clip" | "image" | "wait"; file?: string; clipLen?: number; start: number; end: number; move: Move; ai: boolean };
type Badge = { start: number; end: number; title: string; sub?: string; source?: string };
type Caption = { from: number; to: number; text: string; low?: boolean; bottom?: boolean };

// Scene cuts = middle of the long pauses in voice.wav (silencedetect).
export const SHOTS: Shot[] = [
  // "...s.mp4" = clip pre-stretched with ffmpeg minterpolate (smooth slow motion) to the shot length.
  { id: "01-hook", kind: "clip", file: "s1s.mp4", clipLen: 14.17, start: 0, end: 13.36, move: "out", ai: true },
  { id: "02a-marina", kind: "clip", file: "s2.mp4", clipLen: 7.85, start: 13.36, end: 19.98, move: "in", ai: true },
  { id: "02b-skargard", kind: "clip", file: "s2b.mp4", clipLen: 7.93, start: 19.98, end: 27.03, move: "out", ai: true },
  { id: "03-hammars-kapell", kind: "clip", file: "s3s.mp4", clipLen: 13.3, start: 27.03, end: 39.54, move: "in", ai: true },
  { id: "04-kyrka", kind: "clip", file: "s4s.mp4", clipLen: 13.72, start: 39.54, end: 52.46, move: "out", ai: true },
  { id: "05-boat", kind: "clip", file: "s5s.mp4", clipLen: 12.5, start: 52.46, end: 64.2, move: "right", ai: true },
  { id: "06a-rago-aerial", kind: "clip", file: "s6as.mp4", clipLen: 9.06, start: 64.2, end: 72.6, move: "in", ai: true },
  { id: "06b-rago-path", kind: "clip", file: "s6b.mp4", clipLen: 7.93, start: 72.6, end: 76.96, move: "left", ai: true },
  { id: "07a-vaderskar", kind: "clip", file: "s7s.mp4", clipLen: 10.75, start: 76.96, end: 87.0, move: "in", ai: true },
  { id: "07b-kapell-arkiv", kind: "image", file: "arch7.jpg", start: 87.0, end: 89.86, move: "in", ai: false },
  { id: "08-cta", kind: "clip", file: "s8s.mp4", clipLen: 11.68, start: 89.86, end: 101.2, move: "in", ai: true },
];
export const TOTAL_FRAMES = s(101.2);

const BADGES: Badge[] = [
  { start: 0, end: 13.36, title: "Loftahammar", sub: "Västerviks kommun" },
  { start: 13.36, end: 19.98, title: "Loftahammar", sub: "Västervik · Kalmar län" },
  { start: 19.98, end: 27.03, title: "Tjust skärgård", sub: "Västerviks kommun" },
  { start: 27.03, end: 39.54, title: "Hammars kapell", sub: "1600-talet", source: "Rekonstruktion" },
  { start: 39.54, end: 52.46, title: "Loftahammars kyrka", sub: "Invigd 1764", source: "Källa: Svenska kyrkan" },
  { start: 52.46, end: 64.2, title: "Hasselö · Rågö", sub: "Tjust skärgård" },
  { start: 64.2, end: 76.96, title: "Rågö", sub: "Naturreservat sedan 2013", source: "Källa: Länsstyrelsen Kalmar" },
  { start: 76.96, end: 87.0, title: "Väderskär", sub: "Ytterskärgården", source: "Källa: Länsstyrelsen Kalmar" },
  { start: 87.0, end: 89.86, title: "Väderskärs kapell", sub: "Arkivbild", source: "Foto: Riksantikvarieämbetet (KMB)" },
  { start: 89.86, end: 101.2, title: "Loftahammar", sub: "Tjust skärgård" },
];

export const CAPTIONS: Caption[] = [
  { from: 0.15, to: 3.6, text: "بلدة صغيرة جدًا على ساحل السويد،", low: true },
  { from: 4.0, to: 8.4, text: "لكنها بوابة إلى مئات الجزر والصخور.", low: true },
  { from: 9.0, to: 10.6, text: "هذه Loftahammar،", low: true },
  { from: 11.05, to: 12.75, text: "فهل سمعتم بها من قبل؟", low: true },
  { from: 13.95, to: 16.9, text: "تقع Loftahammar على الساحل الشرقي للسويد،" },
  { from: 17.2, to: 19.7, text: "بين Valdemarsvik و Västervik." },
  { from: 20.25, to: 23.42, text: "تتبع بلدية Västervik في مقاطعة Kalmar،" },
  { from: 23.88, to: 26.45, text: "وأمامها مباشرة أرخبيل Tjust." },
  { from: 27.6, to: 30.4, text: "في أوائل القرن السابع عشر،" },
  { from: 30.69, to: 34.22, text: "كانت هنا كنيسة خشبية صغيرة اسمها Hammars kapell." },
  { from: 34.9, to: 36.48, text: "ومع الزمن تهالكت،" },
  { from: 36.89, to: 38.98, text: "فصار لا بد من كنيسة جديدة." },
  { from: 40.1, to: 42.55, text: "سنة 1752،" },
  { from: 42.64, to: 46.07, text: "سُمح بجمع تبرعات في المملكة كلها." },
  { from: 46.55, to: 48.97, text: "ودُشّنت الكنيسة الجديدة" },
  { from: 49.25, to: 51.94, text: "سنة 1764." },
  { from: 53.0, to: 58.45, text: "في الصيف، تنطلق قوارب الأرخبيل من هنا", low: true },
  { from: 58.74, to: 61.3, text: "إلى جزر مثل Hasselö و Rågö،", low: true },
  { from: 61.61, to: 63.87, text: "وحولك صخور وغابات وماء في كل اتجاه.", low: true },
  { from: 64.51, to: 70.6, text: "جزيرة Rågö جزء من محمية طبيعية منذ عام 2013،" },
  { from: 70.96, to: 72.45, text: "فيها قرية صغيرة،" },
  { from: 72.76, to: 76.7, text: "ومساران للمشي بين الصخور والغابة والبحر." },
  { from: 77.19, to: 80.47, text: "وفي الأرخبيل الخارجي جزيرة Väderskär." },
  { from: 80.85, to: 83.6, text: "في أوائل القرن التاسع عشر" },
  { from: 83.74, to: 86.54, text: "عاشت فيها 22 عائلة من الصيادين،" },
  { from: 86.89, to: 89.5, text: "ولها كنيسة صغيرة قديمة." },
  { from: 90.22, to: 91.3, text: "بلدة صغيرة،", bottom: true },
  { from: 91.57, to: 93.52, text: "وراءها بحر من الجزر.", bottom: true },
  { from: 93.96, to: 95.15, text: "لو زرتم Loftahammar،", bottom: true },
  { from: 95.44, to: 97.95, text: "فإلى أي جزيرة تبدؤون رحلتكم؟", bottom: true },
  { from: 98.48, to: 100.6, text: "اكتبوا لنا في التعليقات.", bottom: true },
];

const kenBurns = (move: Move, p: number) => {
  const ease = Easing.inOut(Easing.cubic);
  const scale = move === "in" ? interpolate(p, [0, 1], [1.04, 1.14], { easing: ease }) : move === "out" ? interpolate(p, [0, 1], [1.14, 1.04], { easing: ease }) : 1.1;
  const tx = move === "left" ? interpolate(p, [0, 1], [30, -30], { easing: ease }) : move === "right" ? interpolate(p, [0, 1], [-30, 30], { easing: ease }) : 0;
  return `scale(${scale}) translateX(${tx}px)`;
};

const Grad: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)" }} />
);

const ShotView: React.FC<{ shot: Shot; dur: number }> = ({ shot, dur }) => {
  const frame = useCurrentFrame();
  const p = frame / dur;
  const fadeIn = interpolate(frame, [0, FADE], [0, 1], { extrapolateRight: "clamp" });
  const opacity = shot.start === 0 ? 1 : fadeIn;
  if (shot.kind === "wait") {
    return (
      <AbsoluteFill style={{ opacity, background: "linear-gradient(160deg, #1d2b3a, #0b1118)", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 54, color: "rgba(255,255,255,0.35)", letterSpacing: 4 }}>SCEN {shot.id.slice(0, 2)}</div>
        <div style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 30, color: "rgba(255,255,255,0.3)", marginTop: 12 }}>väntar på klipp</div>
        <Grad />
      </AbsoluteFill>
    );
  }
  if (shot.kind === "image") {
    return (
      <AbsoluteFill style={{ opacity, backgroundColor: "black" }}>
        <AbsoluteFill style={{ transform: "scale(1.3)", filter: "blur(28px) brightness(0.45)" }}>
          <Img src={staticFile(shot.file!)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 1000, transform: kenBurns(shot.move, p), boxShadow: "0 20px 60px rgba(0,0,0,0.6)", border: "6px solid rgba(255,255,255,0.85)" }}>
            <Img src={staticFile(shot.file!)} style={{ width: "100%", display: "block" }} />
          </div>
        </AbsoluteFill>
        <Grad />
      </AbsoluteFill>
    );
  }
  const shotLen = shot.end - shot.start + FADE / FPS;
  const rate = Math.min(1, (shot.clipLen ?? 8) / shotLen);
  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill style={{ transform: kenBurns(shot.move, p) }}>
        <OffthreadVideo src={staticFile(shot.file!)} playbackRate={rate} volume={0.12} style={{ width: "100%", height: "100%", objectFit: "cover", filter: shot.id.startsWith("03") ? "sepia(0.25) saturate(0.85) contrast(1.06)" : "saturate(1.08) contrast(1.05)" }} />
      </AbsoluteFill>
      <Grad />
    </AbsoluteFill>
  );
};

// Each caption rotates font + entrance motion; each scene has its own accent colour.
const FONTS = [
  { family: "Cairo", weight: 900, size: 70 },
  { family: "Lalezar", weight: 400, size: 80 },
  { family: "Changa", weight: 800, size: 68 },
  { family: "Reem Kufi", weight: 700, size: 74 },
  { family: "El Messiri", weight: 700, size: 74 },
  { family: "Tajawal", weight: 900, size: 72 },
];
const ACCENTS = ["#F2C94C", "#4FD1C5", "#FF8A65", "#F78FB3", "#7FD3FF", "#B5E48C"];
const MOTIONS = ["pop", "up", "blur"] as const;
const sceneIndexAt = (sec: number) => Math.max(0, BADGES.findIndex((b) => sec >= b.start && sec < b.end));
const plain = (w: string) => w.replace(/[ً-ْٰ،.؟,!?:]/g, "");
const isKey = (w: string) => /[A-Za-zÅÄÖåäö0-9]/.test(w);

const BadgeView: React.FC<{ b: Badge; ai: boolean }> = ({ b, ai }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const line = spring({ frame: frame - 14, fps, config: { damping: 200 } });
  const accent = ACCENTS[sceneIndexAt(b.start) % ACCENTS.length];
  return (
    <div style={{ position: "absolute", top: 205, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: enter, transform: `translateY(${(1 - enter) * -40}px)` }}>
      <div style={{ maxWidth: 820, padding: "18px 44px 20px", borderRadius: 28, background: "rgba(12,22,34,0.38)", backdropFilter: "blur(14px)", border: "1.5px solid rgba(255,255,255,0.32)", boxShadow: "0 10px 40px rgba(0,0,0,0.25)", textAlign: "center", fontFamily: "Inter", color: "white", textShadow: "0 2px 10px rgba(0,0,0,0.45)" }}>
        <div style={{ display: "inline-block", height: 5, width: 110 * line, background: accent, borderRadius: 3, marginBottom: 10 }} />
        <div style={{ fontSize: 56, fontWeight: 800, letterSpacing: -0.5, lineHeight: 1.1 }}>{b.title}</div>
        {b.sub && <div style={{ fontSize: 30, fontWeight: 700, opacity: 0.92, marginTop: 6 }}>{b.sub}</div>}
        {b.source && <div style={{ fontSize: 21, fontWeight: 400, opacity: 0.72, marginTop: 8 }}>{b.source}</div>}
        {ai && <div style={{ fontSize: 18, fontWeight: 700, opacity: 0.55, marginTop: 6, letterSpacing: 1 }}>AI-generated visuals</div>}
      </div>
    </div>
  );
};

const CaptionView: React.FC<{ c: Caption; idx: number }> = ({ c, idx }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = s(c.to) - s(c.from);
  const font = FONTS[idx % FONTS.length];
  const accent = ACCENTS[sceneIndexAt(c.from) % ACCENTS.length];
  const motion = MOTIONS[idx % MOTIONS.length];
  const words = c.text.split(" ");
  // word timing: spread the spoken span over the words by letter count
  const lens = words.map((w) => Math.max(2, plain(w).length));
  const total = lens.reduce((a, b) => a + b, 0);
  const span = dur * 0.94;
  let acc = 0;
  const starts = lens.map((l) => { const st = (acc / total) * span; acc += l; return st; });
  const ends = starts.map((st, i) => (i < starts.length - 1 ? starts[i + 1] : span));
  const inP = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const out = interpolate(frame, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blockT = motion === "pop" ? `scale(${0.86 + 0.14 * inP})` : motion === "up" ? `translateY(${(1 - inP) * 50}px)` : "none";
  const blockF = motion === "blur" ? `blur(${(1 - inP) * 12}px)` : "none";
  return (
    <div style={{ position: "absolute", left: 100, right: 150, top: c.bottom ? "77%" : c.low ? "63%" : "47%", transform: "translateY(-50%)", display: "flex", justifyContent: "center" }}>
      <div style={{ direction: "rtl", textAlign: "center", lineHeight: 1.5, opacity: out * Math.min(1, inP * 1.5), transform: blockT, filter: blockF }}>
        {words.map((w, i) => {
          const pw = spring({ frame: frame - starts[i], fps, config: { damping: 14, stiffness: 180 } });
          const active = frame >= starts[i] && frame < ends[i] + 2;
          const spoken = frame >= starts[i];
          const latin = /[A-Za-zÅÄÖåäö]/.test(w);
          const color = active ? accent : isKey(w) && spoken ? accent : "white";
          return (
            <span key={i} style={{
              display: "inline-block", margin: "0 9px",
              fontFamily: latin ? "Inter" : font.family, fontWeight: latin ? 800 : font.weight,
              fontSize: latin ? Math.round(font.size * 0.86) : font.size,
              color, opacity: spoken ? 1 : 0.5,
              transform: `translateY(${spoken ? (1 - pw) * 18 : 0}px) scale(${active ? 1.08 : 1})`,
              WebkitTextStroke: "2.5px rgba(0,0,0,0.55)", paintOrder: "stroke fill",
              textShadow: "0 4px 20px rgba(0,0,0,0.65)",
            }}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};

export const LoftaMontage: React.FC<{ showCaptions: boolean }> = ({ showCaptions }) => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {SHOTS.map((sh, i) => {
      const from = s(sh.start);
      const dur = s(sh.end) - from + (i < SHOTS.length - 1 ? FADE : 0);
      return (
        <Sequence key={sh.id} name={sh.id} from={from} durationInFrames={dur}>
          <ShotView shot={sh} dur={dur} />
        </Sequence>
      );
    })}
    {BADGES.map((b, i) => (
      <Sequence key={"b" + i} name={`badge ${b.title}`} from={s(b.start)} durationInFrames={s(b.end) - s(b.start)}>
        <BadgeView b={b} ai={b.title !== "Väderskärs kapell"} />
      </Sequence>
    ))}
    {showCaptions && CAPTIONS.map((c, j) => (
      <Sequence key={"c" + j} name={`cap ${j + 1}`} from={s(c.from)} durationInFrames={s(c.to) - s(c.from)}>
        <CaptionView c={c} idx={j} />
      </Sequence>
    ))}
    <Audio src={staticFile("voice.wav")} />
    <Audio src={staticFile("music.wav")} volume={0.13} />
  </AbsoluteFill>
);
