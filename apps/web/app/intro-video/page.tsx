"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/*
 * A 15-second personal intro film. Everything on screen is worked out from one number, the time `t`,
 * so the same timeline plays live here and renders frame by frame to an MP4 (`?render=1` exposes
 * window.__seek for scripts/intro-video/capture.mjs; craft clips are seeked to the frame and waited on).
 *
 * The grammar, from two launch films: a small mark (the avatar) holds the frame while scenes hard-cut
 * around it; it sits inside sentences like a word, wears a ring of ticks, is orbited by work, and
 * finally climbs a ladder of the jobs that got me here. Lots of empty space: nothing is zoomed in.
 */

// The frame: 16:9 by default, 9:16 with ?vertical=1. Set once after mount, before the first real frame.
let W = 1920;
let H = 1080;
let CX = W / 2;
let CY = H / 2;
let VERT = false;
function setLayout(vertical: boolean) {
  VERT = vertical;
  W = vertical ? 1080 : 1920;
  H = vertical ? 1920 : 1080;
  CX = W / 2;
  CY = H / 2;
}
const DURATION = 15;

const BLACK = "#000000";
const BLUE = "#155DFC"; // the site's blue pill
const CREAM = "#FAFAF7";
const LIGHT = "#F4F4F5";
const WHITE = "#FFFFFF";
const INK = "#0A0A0A";
const YELLOW = "#FEF08A"; // the hero's marks
const PINK = "#F5D0FE";
const MONO = "var(--font-geist-mono), ui-monospace, monospace";

const AV = 110; // the avatar, small

// ---------- timing helpers ----------
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const mix = (a: number, b: number, x: number) => a + (b - a) * x;
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const pop = (x: number) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const typed = (text: string, t: number, a: number, cps: number) => text.slice(0, Math.max(0, Math.floor((t - a) * cps)));

// ---------- the cut list (seconds); scripts/intro-video/soundtrack.py keeps a copy ----------
const S = {
  ring: 0, // blue, ticks draw a ring round the avatar
  hey: 1.3, // cream, hey, I'm (avatar) Parth Arora.
  fe: 2.5, // black, Frontend (avatar) developer.
  grew: 3.5, // blue, who grew into a full-stack (avatar) AI engineer.
  chips: 4.9, // light, chips either side of the name, the active one moving
  orbit: 6.1, // black, craft posters orbit the avatar
  craft: 7.3, // craft overlay: three clips playing
  mvp: 9.4, // cream, MVPs (avatar) under a week. + project windows
  ladder: 10.4, // the career ladder
  end: 13.2, // lockup
};

const CRAFTS = [
  { title: "Interactive Carousel", n: 1, dur: 7.8 },
  { title: "Hold To Delete", n: 2, dur: 9.6 },
  { title: "Parallax Images", n: 3, dur: 13.1 },
  { title: "Side Navigation", n: 4, dur: 12.5 },
  { title: "Stopwatch", n: 6, dur: 20.5 },
  { title: "Hover Marquee", n: 7, dur: 17.5 },
  { title: "Save Toggle", n: 8, dur: 11.3 },
  { title: "Flip Card", n: 9, dur: 10.6 },
];

// ---------- pieces ----------

function Avatar({ x = CX, y = CY, size = AV, scale = 1, round = false }: { x?: number; y?: number; size?: number; scale?: number; round?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- frame-exact render, no optimisation wanted
    <img
      src="/avatar.png"
      alt=""
      width={size}
      height={size}
      className="absolute"
      style={{
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: round ? "50%" : size * 0.27,
        transform: `scale(${scale})`,
        boxShadow: "0 14px 40px rgba(0,0,0,0.22)",
        zIndex: 20,
      }}
    />
  );
}

/** The avatar as a word: an inline square that sits on the text's line. */
function InlineAvatar({ size, scale = 1 }: { size: number; scale?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- frame-exact render
    <img
      src="/avatar.png"
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size, borderRadius: size * 0.27, transform: `scale(${scale})`, boxShadow: "0 10px 30px rgba(0,0,0,0.2)", flexShrink: 0 }}
    />
  );
}

/** "left (avatar) right", centred; the two halves slide in from either side, the avatar pops. */
function Sentence({ t, at, left, right, color, size = VERT ? 62 : 84, y = CY, mark }: { t: number; at: number; left: React.ReactNode; right: React.ReactNode; color: string; size?: number; y?: number; mark?: { side: "left" | "right"; bg: string; at: number } }) {
  const a = pop(span(t, at + 0.02, at + 0.32));
  const l = easeOut(span(t, at + 0.08, at + 0.38));
  const r = easeOut(span(t, at + 0.16, at + 0.46));
  const markP = mark ? easeOut(span(t, mark.at, mark.at + 0.3)) : 0;
  const marked = (side: "left" | "right", node: React.ReactNode) =>
    mark && mark.side === side ? (
      <span style={{ backgroundImage: `linear-gradient(${mark.bg}, ${mark.bg})`, backgroundSize: `${markP * 100}% 100%`, backgroundRepeat: "no-repeat", padding: "0 0.18em", borderRadius: 12, color: markP > 0.02 ? INK : color }}>{node}</span>
    ) : (
      node
    );
  return (
    <div className="absolute flex items-center justify-center font-semibold" style={{ left: 0, right: 0, top: y - size * 0.7, height: size * 1.4, fontSize: size, letterSpacing: -size * 0.035, color, gap: size * 0.28, whiteSpace: "nowrap" }}>
      <span style={{ opacity: l, transform: `translateX(${(1 - l) * -40}px)` }}>{marked("left", left)}</span>
      <InlineAvatar size={Math.round(size * 1.05)} scale={a} />
      <span style={{ opacity: r, transform: `translateX(${(1 - r) * 40}px)` }}>{marked("right", right)}</span>
    </div>
  );
}

/** A craft clip, held on the film's clock: in render mode the capture waits until it has seeked. */
function Clip({ n, time, dur }: { n: number; time: number; dur: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const target = ((time % dur) + dur) % dur;
  useLayoutEffect(() => {
    const v = ref.current;
    if (v && Math.abs(v.currentTime - target) > 0.001) v.currentTime = target;
  }, [target]);
  return (
    <video
      ref={ref}
      src={`/videos/craft${n}.mp4`}
      data-target={target}
      muted
      playsInline
      preload="auto"
      onLoadedMetadata={(e) => {
        e.currentTarget.currentTime = target;
      }}
      className="block size-full object-cover"
    />
  );
}

function Window({ children, label, style }: { children: React.ReactNode; label: string; style: React.CSSProperties }) {
  return (
    <div className="absolute overflow-hidden rounded-[18px] border border-white/10 bg-[#111]" style={{ boxShadow: "0 40px 90px rgba(0,0,0,0.45)", ...style }}>
      <div className="flex h-9 items-center gap-1.5 border-b border-white/5 bg-[#161616] px-4">
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />
        ))}
        <span className="ml-3 text-[14px] text-white/45" style={{ fontFamily: MONO }}>
          {label}
        </span>
      </div>
      <div style={{ height: "calc(100% - 36px)" }}>{children}</div>
    </div>
  );
}

function Stage({ bg, children }: { bg: string; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: bg }}>
      {children}
    </div>
  );
}

// ---------- the film ----------

function Scene({ t }: { t: number }) {
  // 1. ring: blue, ticks draw round the avatar
  if (t < S.hey) {
    const ticks = 72;
    const draw = span(t, 0.15, 0.85);
    const spin = t * 18;
    return (
      <Stage bg={BLUE}>
        {Array.from({ length: ticks }, (_, i) => {
          if (i / ticks >= draw) return null;
          const long = i % 6 === 0;
          const len = long ? 34 : 18;
          const r = 178;
          return (
            <div
              key={i}
              className="absolute"
              style={{ left: CX - 1.5, top: CY - r - len, width: 3, height: len, background: WHITE, opacity: long ? 0.95 : 0.55, borderRadius: 2, transformOrigin: `1.5px ${r + len}px`, transform: `rotate(${(i / ticks) * 360 + spin}deg)` }}
            />
          );
        })}
        <Avatar scale={pop(span(t, 0.05, 0.45))} />
      </Stage>
    );
  }

  // 2. hey: cream, the avatar as a word
  if (t < S.fe) {
    return (
      <Stage bg={CREAM}>
        <Sentence t={t} at={S.hey} left="hey, I'm" right="Parth Arora." color={INK} />
      </Stage>
    );
  }

  // 3. frontend: black
  if (t < S.grew) {
    return (
      <Stage bg={BLACK}>
        <Sentence t={t} at={S.fe} left="Frontend" right="developer." color={WHITE} />
      </Stage>
    );
  }

  // 4. grew: blue, the turn; the mark lands on AI engineer
  if (t < S.chips) {
    const k = easeOut(span(t, S.grew + 0.05, S.grew + 0.3));
    return (
      <Stage bg={BLUE}>
        <div className="absolute left-0 right-0 text-center text-[40px] font-medium" style={{ top: CY - 150, color: "rgba(255,255,255,0.75)", opacity: k, transform: `translateY(${(1 - k) * 14}px)`, letterSpacing: -0.8 }}>
          who grew into a
        </div>
        <Sentence t={t} at={S.grew + 0.25} left="full-stack" right="AI engineer." color={WHITE} y={CY + 30} mark={{ side: "right", bg: YELLOW, at: S.grew + 0.75 }} />
      </Stage>
    );
  }

  // 5. chips: the name between chips, the active chip moving across
  if (t < S.orbit) {
    const chips = ["Design", "Frontend", "Backend", "AI"];
    const active = Math.min(chips.length - 1, Math.floor((t - S.chips - 0.2) / 0.24));
    const appear = (i: number) => pop(span(t, S.chips + i * 0.05, S.chips + i * 0.05 + 0.3));
    const chip = (i: number) => {
      const on = t >= S.chips + 0.2 && i === active;
      return (
        <div key={chips[i]} className="flex h-[64px] items-center rounded-[16px] px-7 text-[28px] font-medium" style={{ background: on ? INK : WHITE, color: on ? WHITE : "rgba(10,10,10,0.7)", border: "1px solid rgba(10,10,10,0.08)", boxShadow: on ? "0 10px 24px rgba(0,0,0,0.18)" : "none", transform: `scale(${appear(i)})` }}>
          {chips[i]}
        </div>
      );
    };
    const name = (
      <div className="mx-6 flex items-center gap-4">
        <InlineAvatar size={84} scale={pop(span(t, S.chips, S.chips + 0.3))} />
        <span className="text-[56px] font-semibold" style={{ color: INK, letterSpacing: -1.8 }}>
          Parth Arora
        </span>
      </div>
    );
    if (VERT) {
      return (
        <Stage bg={LIGHT}>
          <div className="absolute left-0 right-0 flex justify-center" style={{ top: CY - 130, height: 100 }}>
            {name}
          </div>
          <div className="absolute left-0 right-0 flex items-center justify-center gap-4" style={{ top: CY + 30, height: 100 }}>
            {chip(0)}
            {chip(1)}
            {chip(2)}
            {chip(3)}
          </div>
        </Stage>
      );
    }
    return (
      <Stage bg={LIGHT}>
        <div className="absolute left-0 right-0 flex items-center justify-center gap-5" style={{ top: CY - 50, height: 100 }}>
          {chip(0)}
          {chip(1)}
          {name}
          {chip(2)}
          {chip(3)}
        </div>
      </Stage>
    );
  }

  // 6. orbit: black, craft posters circle the avatar
  if (t < S.craft) {
    const spin = (t - S.orbit) * 0.35;
    return (
      <Stage bg={BLUE}>
        {CRAFTS.map((c, i) => {
          const a = (i / CRAFTS.length) * Math.PI * 2 + spin - Math.PI / 2;
          const p = pop(span(t, S.orbit + i * 0.05, S.orbit + i * 0.05 + 0.35));
          const x = CX + Math.cos(a) * (VERT ? 360 : 560);
          const y = CY + Math.sin(a) * (VERT ? 560 : 330);
          return (
            // eslint-disable-next-line @next/next/no-img-element -- frame-exact render
            <img
              key={c.n}
              src={`/videos/posters/craft${c.n}.jpg`}
              alt=""
              className="absolute object-cover"
              style={{ left: x - 105, top: y - 66, width: 210, height: 132, borderRadius: 16, border: "3px solid rgba(255,255,255,0.9)", transform: `scale(${p})`, boxShadow: "0 24px 50px rgba(0,0,30,0.35)" }}
            />
          );
        })}
        <Avatar />
        <div className="absolute left-0 right-0 text-center text-[22px]" style={{ top: CY + 90, color: "rgba(255,255,255,0.8)", fontFamily: MONO, opacity: easeOut(span(t, S.orbit + 0.4, S.orbit + 0.7)) }}>
          crafts
        </div>
      </Stage>
    );
  }

  // 7. craft overlay: three clips playing in floating windows
  if (t < S.mvp) {
    const local = t - S.craft;
    const picks = VERT
      ? [
          { c: CRAFTS[2]!, x: CX - 40, y: CY - 500, w: 740, h: 400, rot: -3, at: 0.12 },
          { c: CRAFTS[0]!, x: CX, y: CY, w: 840, h: 470, rot: 0, at: 0 },
          { c: CRAFTS[7]!, x: CX + 40, y: CY + 500, w: 740, h: 400, rot: 3, at: 0.22 },
        ]
      : [
          { c: CRAFTS[2]!, x: CX - 590, y: CY + 40, w: 520, h: 340, rot: -4, at: 0.12 },
          { c: CRAFTS[0]!, x: CX, y: CY + 10, w: 640, h: 420, rot: 0, at: 0 },
          { c: CRAFTS[7]!, x: CX + 590, y: CY + 40, w: 520, h: 340, rot: 4, at: 0.22 },
        ];
    return (
      <Stage bg="#0A0A0A">
        <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1.2px, transparent 1.2px)", backgroundSize: "28px 28px" }} />
        <div className="absolute left-0 right-0 flex items-center justify-center gap-4" style={{ top: VERT ? 150 : 96, opacity: easeOut(span(t, S.craft, S.craft + 0.3)) }}>
          <InlineAvatar size={56} />
          <span className="text-[30px] font-medium text-white" style={{ letterSpacing: -0.5 }}>
            crafted by Parth
          </span>
        </div>
        {picks.map(({ c, x, y, w, h, rot, at }, i) => {
          const p = pop(span(local, at, at + 0.4));
          const drift = Math.sin((local + i) * 0.9) * 6;
          return (
            <Window key={c.n} label={c.title} style={{ left: x - w / 2, top: y - h / 2 + drift, width: w, height: h, transform: `rotate(${rot}deg) scale(${p})`, zIndex: i === 1 ? 3 : 2 }}>
              <Clip n={c.n} time={local + 0.4} dur={c.dur} />
            </Window>
          );
        })}
        <div className="absolute left-0 right-0 text-center text-[22px]" style={{ bottom: VERT ? 140 : 80, color: "rgba(255,255,255,0.5)", fontFamily: MONO, opacity: easeOut(span(t, S.craft + 0.5, S.craft + 0.8)) }}>
          ui.partharora.in
        </div>
      </Stage>
    );
  }

  // 8. mvp: cream, the promise, with two products rising behind it
  if (t < S.ladder) {
    const local = t - S.mvp;
    const rise = (d: number) => easeOut(span(local, 0.25 + d, 0.65 + d));
    const shots = [
      { src: "/projects/taskboard-og.png", label: "tasks.partharora.in", x: VERT ? CX - 40 : CX - 330, top: VERT ? CY - 330 : CY - 20, rot: -3, d: 0 },
      { src: "/projects/usefork-og.jpg", label: "ui.partharora.in", x: VERT ? CX + 40 : CX + 330, top: VERT ? CY + 140 : CY - 20, rot: 3, d: 0.08 },
    ];
    return (
      <Stage bg={CREAM}>
        <Sentence t={t} at={S.mvp} left="MVPs" right="under a week." color={INK} y={VERT ? CY - 560 : CY - 200} size={VERT ? 62 : 76} mark={{ side: "right", bg: PINK, at: S.mvp + 0.35 }} />
        {shots.map((s) => (
          <Window key={s.src} label={s.label} style={{ left: s.x - (VERT ? 380 : 290), top: mix(H + 40, s.top, rise(s.d)), width: VERT ? 760 : 580, height: VERT ? 430 : 340, transform: `rotate(${s.rot}deg)` }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- frame-exact render */}
            <img src={s.src} alt="" className="block size-full object-cover object-top" />
          </Window>
        ))}
      </Stage>
    );
  }

  // 9. ladder: the avatar, as a circle, climbs the jobs that got me here
  if (t < S.end) {
    const rungs = [
      { title: "Frontend developer", sub: "where it started" },
      { title: "Dodo Payments", sub: "open source · billingSDK · Oct 2025" },
      { title: "Team Shiksha", sub: "open source · RSVP · Dec 2025" },
      { title: "ThoughtSol Infotech", sub: "founding engineer · Jan 2026" },
      { title: "Full-stack AI engineer", sub: "now", top: true },
    ];
    const GAP = 170;
    const LX = CX - (VERT ? 270 : 230); // ladder centre line
    const RAIL = 64; // half the ladder's width
    const climbAt = [0.3, 0.8, 1.3, 1.8]; // seconds into the scene, one per step up
    const local = t - S.ladder;
    let pos = 0;
    let hop = 0;
    climbAt.forEach((a) => {
      const k = span(local, a, a + 0.32);
      pos += easeInOut(k);
      hop += Math.sin(Math.PI * k) * 26;
    });
    const rungY = (i: number) => CY + 260 - i * GAP; // world space
    const cam = Math.max(0, (pos - 1.2) * GAP); // the camera follows once past the first rung
    const avatarY = rungY(pos) - 62 - hop + cam;
    const level = Math.round(pos);
    const fadeIn = easeOut(span(local, 0, 0.25));
    return (
      <Stage bg={BLACK}>
        <div className="absolute inset-0" style={{ opacity: fadeIn }}>
          {[-RAIL, RAIL].map((dx) => (
            <div key={dx} className="absolute rounded-full" style={{ left: LX + dx - 3, top: rungY(rungs.length - 1) - 120 + cam, width: 6, height: GAP * (rungs.length - 1) + 520, background: "rgba(255,255,255,0.22)" }} />
          ))}
          {rungs.map((r, i) => {
            const y = rungY(i) + cam;
            const reached = level >= i;
            const current = level === i;
            return (
              <div key={r.title}>
                <div className="absolute rounded-full" style={{ left: LX - RAIL, top: y - 3, width: RAIL * 2, height: 6, background: reached ? (r.top ? YELLOW : WHITE) : "rgba(255,255,255,0.22)" }} />
                <div className="absolute" style={{ left: LX + RAIL + 56, top: y - 34, opacity: current ? 1 : reached ? 0.45 : 0.25 }}>
                  <div className="text-[40px] font-semibold" style={{ color: WHITE, letterSpacing: -1, lineHeight: "46px" }}>
                    {r.top && current ? <span style={{ background: YELLOW, color: INK, padding: "0 10px", borderRadius: 8 }}>{r.title}</span> : r.title}
                  </div>
                  <div className="mt-1 text-[20px]" style={{ color: "rgba(255,255,255,0.6)", fontFamily: MONO }}>
                    {r.sub}
                  </div>
                </div>
              </div>
            );
          })}
          <Avatar x={LX} y={avatarY} size={92} round />
        </div>
      </Stage>
    );
  }

  // 10. lockup: avatar, name, the line, the domain
  const local = t - S.end;
  const a = pop(span(local, 0.05, 0.4));
  const name = easeOut(span(local, 0.2, 0.5));
  const line = easeOut(span(local, 0.55, 0.85));
  const url = easeOut(span(local, 0.85, 1.15));
  return (
    <Stage bg={BLACK}>
      <div className="absolute left-0 right-0 flex items-center justify-center gap-6" style={{ top: CY - 90, height: 120 }}>
        <InlineAvatar size={104} scale={a} />
        <span className="font-semibold" style={{ fontSize: VERT ? 76 : 92, color: WHITE, letterSpacing: -3, opacity: name, clipPath: `inset(0 ${(1 - name) * 100}% 0 0)` }}>
          Parth Arora
        </span>
      </div>
      <div className="absolute left-0 right-0 text-center text-[32px]" style={{ top: CY + 52, color: "rgba(255,255,255,0.6)", opacity: line, letterSpacing: -0.4 }}>
        frontend developer → <span style={{ color: WHITE }}>full-stack AI engineer</span>
      </div>
      <div className="absolute left-0 right-0 text-center text-[24px]" style={{ top: CY + 118, color: "rgba(255,255,255,0.45)", fontFamily: MONO, opacity: url }}>
        {typed("partharora.in", t, S.end + 0.85, 30)}
      </div>
    </Stage>
  );
}

// ---------- the harness: live preview, or frame-exact render ----------

declare global {
  interface Window {
    __seek?: (t: number) => Promise<void>;
    __duration?: number;
    __ready?: boolean;
  }
}

/** Resolves once every craft clip on screen shows the frame it was asked for. */
async function clipsSettled() {
  const deadline = performance.now() + 5000;
  for (;;) {
    const videos = [...document.querySelectorAll<HTMLVideoElement>("video[data-target]")];
    const ok = videos.every((v) => v.readyState >= 2 && !v.seeking && Math.abs(v.currentTime - Number(v.dataset.target)) < 0.05);
    if (ok || performance.now() > deadline) return;
    await new Promise((r) => setTimeout(r, 25));
  }
}

export default function IntroVideoPage() {
  const [t, setT] = useState(0);
  // Bumped on every seek so a seek to the current time still renders (and resolves).
  const [seekId, setSeekId] = useState(0);
  const [render, setRender] = useState(false);
  const [scale, setScale] = useState(0.5);
  const [playing, setPlaying] = useState(true);
  const settle = useRef<(() => void) | null>(null);

  // Render mode: the capture script drives time and waits for the frame to paint.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isRender = params.has("render");
    setLayout(params.get("vertical") === "1");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once after mount, avoids a hydration mismatch
    setRender(isRender);
    window.__duration = DURATION;
    window.__seek = (time: number) =>
      new Promise<void>((resolve) => {
        settle.current = resolve;
        setT(time);
        setSeekId((n) => n + 1);
      });
    window.__ready = true;
  }, []);

  useLayoutEffect(() => {
    if (!settle.current) return;
    const done = settle.current;
    settle.current = null;
    clipsSettled().then(() => requestAnimationFrame(() => requestAnimationFrame(() => done())));
  }, [t, seekId]);

  // Preview mode: loop in real time, scaled to fit the window.
  useEffect(() => {
    if (render) return;
    const fit = () => setScale(Math.min((window.innerWidth - 32) / W, (window.innerHeight - 96) / H));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [render]);

  useEffect(() => {
    if (render || !playing) return;
    let raf = 0;
    const start = performance.now() - t * 1000;
    const tick = (now: number) => {
      setT(((now - start) / 1000) % DURATION);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restart only on play/pause
  }, [render, playing]);

  const stage = (
    <div className="relative overflow-hidden" style={{ width: W, height: H, fontFamily: "var(--font-inter), sans-serif" }}>
      <Scene t={t} />
    </div>
  );

  if (render) return <div className="fixed inset-0 z-[1000] bg-black">{stage}</div>;

  return (
    <div className="fixed inset-0 z-[1000] flex flex-col items-center justify-center gap-4 bg-neutral-950">
      <div style={{ width: W * scale, height: H * scale }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: "0 0" }}>{stage}</div>
      </div>
      <div className="flex items-center gap-3 text-sm text-white/70">
        <button type="button" className="rounded-full bg-white/10 px-4 py-1.5" onClick={() => setPlaying((p) => !p)}>
          {playing ? "Pause" : "Play"}
        </button>
        <input type="range" min={0} max={DURATION} step={1 / 30} value={t} onChange={(e) => { setPlaying(false); setT(Number(e.target.value)); }} className="w-96" />
        <span className="w-14 tabular-nums">{t.toFixed(2)}s</span>
      </div>
    </div>
  );
}
