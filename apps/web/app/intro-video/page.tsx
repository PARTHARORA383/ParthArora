"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/*
 * A 15-second personal intro film. Everything on screen is worked out from one number, the time `t`,
 * so the same timeline plays live here and renders frame by frame to an MP4 (`?render=1` exposes
 * window.__seek for scripts/intro-video/capture.mjs).
 *
 * The grammar: the avatar never leaves the centre; the world around it hard-cuts every half second
 * to a second (black, blue, light), each cut adding one thing about me.
 */

const W = 1920;
const H = 1080;
const CX = W / 2;
const CY = H / 2;
const DURATION = 15;

const BLACK = "#000000";
const BLUE = "#155DFC"; // the site's blue pill
const BLUE_DEEP = "#0B3BC4";
const LIGHT = "#F4F4F5";
const WHITE = "#FFFFFF";
const INK = "#0A0A0A";
const YELLOW = "#FEF08A"; // the hero's marks
const PINK = "#F5D0FE";

const AV = 200; // avatar size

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

// ---------- the cut list (seconds) ----------
const S = {
  open: 0, // black, avatar pops in
  chips: 0.9, // blue, "hey, I'm Parth Arora" chips
  dots: 1.85, // black, dots fly into the avatar
  term: 2.45, // terminal whoami on a dark grid
  handle: 3.45, // blue, @partharora9128
  work: 4.15, // light, project screenshots slide past
  name: 5.35, // black, wordmark
  marquee: 6.05, // blue, giant PARTHARORA.IN
  roll: 7.2, // blue, rolling list of what I do
  hero: 8.8, // white, the hero line with its marks
  exp: 10.35, // black, experience flashes
  pulse: 11.85, // black, avatar alone, a ring goes out
  end: 12.6, // end card
};

function Avatar({ x = CX, y = CY, scale = 1, size = AV, ring }: { x?: number; y?: number; scale?: number; size?: number; ring?: string }) {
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
        borderRadius: size * 0.27,
        transform: `scale(${scale})`,
        boxShadow: ring ? `0 0 0 6px ${ring}` : "0 18px 50px rgba(0,0,0,0.25)",
        zIndex: 20,
      }}
    />
  );
}

function Mono({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div className="absolute font-mono whitespace-pre" style={{ fontFamily: "var(--font-geist-mono), monospace", ...style }}>
      {children}
    </div>
  );
}

function Scene({ t }: { t: number }) {
  // ---- 1. open: black, avatar pops in ----
  if (t < S.chips) {
    const p = pop(span(t, 0.1, 0.5));
    return (
      <Stage bg={BLACK}>
        <Avatar scale={p} />
      </Stage>
    );
  }

  // ---- 2. chips: a command bar that spells the hello, the avatar is its last key ----
  if (t < S.dots) {
    const words = ["hey,", "I'm", "Parth", "Arora"];
    const shown = Math.min(words.length, Math.floor((t - S.chips) / 0.16) + 1);
    const chipW = [118, 98, 142, 142];
    const gap = 14;
    const total = chipW.reduce((a, b) => a + b, 0) + gap * words.length;
    let x = CX - AV / 2 - 24 - total;
    return (
      <Stage bg={`radial-gradient(120% 120% at 50% 0%, ${BLUE} 0%, ${BLUE_DEEP} 100%)`}>
        <div
          className="absolute rounded-[34px]"
          style={{ left: x - 22, top: CY - AV / 2 - 22, width: total + AV + 24 + 44, height: AV + 44, background: "rgba(8,12,30,0.85)", boxShadow: "0 30px 80px rgba(0,0,0,0.35)" }}
        />
        {words.map((w, i) => {
          const left = x;
          x += chipW[i]! + gap;
          if (i >= shown) return null;
          const p = pop(span(t, S.chips + i * 0.16, S.chips + i * 0.16 + 0.22));
          return (
            <div
              key={w}
              className="absolute flex items-center justify-center rounded-2xl text-[40px] font-medium"
              style={{ left, top: CY - 42, width: chipW[i], height: 84, background: "#1C2133", color: WHITE, transform: `scale(${p})` }}
            >
              {w}
            </div>
          );
        })}
        <Avatar />
      </Stage>
    );
  }

  // ---- 3. dots: black, blue specks streak into the avatar ----
  if (t < S.term) {
    const k = span(t, S.dots, S.term);
    const specks = Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * Math.PI * 2 + i * 0.7;
      const r0 = 520 + (i % 4) * 90;
      const delay = (i % 5) * 0.08;
      const p = easeInOut(clamp01((k - delay) / 0.7));
      const r = mix(r0, AV * 0.4, p);
      return { x: CX + Math.cos(angle) * r, y: CY + Math.sin(angle) * r * 0.75, s: 6 + (i % 3) * 5, o: 1 - p * 0.6 };
    });
    return (
      <Stage bg={BLACK}>
        {specks.map((d, i) => (
          <div key={i} className="absolute rounded-full" style={{ left: d.x - d.s / 2, top: d.y - d.s / 2, width: d.s, height: d.s, background: i % 3 ? BLUE : "#8FAEFF", opacity: d.o }} />
        ))}
        <Avatar scale={1 + 0.04 * Math.sin(k * Math.PI)} />
      </Stage>
    );
  }

  // ---- 4. terminal: whoami on a dark grid ----
  if (t < S.handle) {
    const lines = [
      "> whoami",
      "parth arora ........................ [ok]",
      "full-stack ai engineer ............. [ok]",
      "6 mvps shipped ..................... [ok]",
      "currently building",
    ];
    const local = t - S.term;
    const out = lines.map((l, i) => typed(l, local, i * 0.17, 120));
    return (
      <Stage bg="#050913">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "linear-gradient(rgba(64,110,255,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(64,110,255,0.09) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <Mono style={{ left: 110, top: 96, fontSize: 30, lineHeight: "50px", color: "#6F95FF" }}>
          {out.join("\n")}
          <span style={{ opacity: Math.floor(local * 4) % 2 ? 0 : 1 }}>▍</span>
        </Mono>
        <Avatar />
      </Stage>
    );
  }

  // ---- 5. handle: blue flood, @partharora9128 ----
  if (t < S.work) {
    const p = easeOut(span(t, S.handle + 0.05, S.handle + 0.3));
    return (
      <Stage bg={BLUE}>
        <Avatar x={CX - 230} />
        <div className="absolute text-[64px] font-medium" style={{ left: CX - 100, top: CY - 42, color: WHITE, opacity: p, transform: `translateX(${(1 - p) * 30}px)`, letterSpacing: -1 }}>
          @partharora9128
        </div>
      </Stage>
    );
  }

  // ---- 6. work: light, project screenshots slide past the avatar ----
  if (t < S.name) {
    const shots = [
      { src: "/projects/taskboard-og.png", label: "tasks.partharora.in", at: S.work },
      { src: "/projects/usefork-og.jpg", label: "ui.partharora.in", at: S.work + 0.6 },
    ];
    return (
      <Stage bg={LIGHT}>
        {shots.map((s, i) => {
          const into = easeOut(span(t, s.at, s.at + 0.35));
          const away = i === 0 ? easeInOut(span(t, s.at + 0.6, s.at + 0.78)) : 0;
          if (t < s.at) return null;
          const x = mix(W + 40, CX + 40, into) - away * 2200;
          return (
            <div key={s.src} className="absolute" style={{ left: x, top: CY - 260, width: 900, zIndex: 10 + i }}>
              <div className="overflow-hidden rounded-[22px] border border-black/10 bg-white" style={{ boxShadow: "0 40px 90px rgba(0,0,0,0.18)" }}>
                <div className="flex h-11 items-center gap-2 border-b border-black/5 px-5">
                  {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
                    <span key={c} className="size-3 rounded-full" style={{ background: c }} />
                  ))}
                  <span className="ml-4 text-[17px] text-black/50" style={{ fontFamily: "var(--font-geist-mono), monospace" }}>
                    {s.label}
                  </span>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element -- frame-exact render */}
                <img src={s.src} alt="" className="block h-[476px] w-full object-cover object-top" />
              </div>
            </div>
          );
        })}
        <Avatar x={CX - 330} />
      </Stage>
    );
  }

  // ---- 7. name: black, wordmark ----
  if (t < S.marquee) {
    const p = easeOut(span(t, S.name + 0.05, S.name + 0.3));
    return (
      <Stage bg={BLACK}>
        <Avatar x={CX - 250} />
        <div className="absolute text-[96px] font-semibold" style={{ left: CX - 120, top: CY - 62, color: WHITE, letterSpacing: -3, opacity: p, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>
          Parth Arora
        </div>
      </Stage>
    );
  }

  // ---- 8. marquee: giant PARTHARORA.IN rows sliding opposite ways ----
  if (t < S.roll) {
    const local = t - S.marquee;
    const row = "PARTHARORA.IN  PARTHARORA.IN  PARTHARORA.IN  PARTHARORA.IN  ";
    const style: React.CSSProperties = { fontSize: 230, lineHeight: 1, fontWeight: 800, letterSpacing: -6, color: INK, whiteSpace: "nowrap" };
    return (
      <Stage bg={BLUE}>
        <div className="absolute" style={{ ...style, top: -70, left: -300 - local * 520 }}>
          {row}
        </div>
        <div className="absolute" style={{ ...style, bottom: -70, left: -1500 + local * 520 }}>
          {row}
        </div>
        <Avatar />
      </Stage>
    );
  }

  // ---- 9. roll: what I do, rolling past the avatar like a slot ----
  if (t < S.hero) {
    const words = ["Design", "Build", "Ship", "RAG", "Voice AI", "Agents", "Next.js", "FastAPI", "Azure", "Cloudflare", "MVPs"];
    const step = 0.14;
    const k = (t - S.roll) / step;
    const idx = Math.min(words.length - 1, Math.floor(k));
    const frac = idx === words.length - 1 ? 0 : easeInOut(clamp01((k - idx) * 1.6));
    const rowH = 66;
    return (
      <Stage bg={BLUE}>
        {words.map((w, i) => {
          const pos = i - idx - frac; // 0 = level with the avatar
          const y = CY - rowH / 2 + pos * rowH;
          const d = Math.abs(pos);
          if (d > 6) return null;
          return (
            <div key={w} className="absolute text-[54px] font-medium" style={{ left: CX + AV / 2 + 40, top: y, height: rowH, lineHeight: `${rowH}px`, color: WHITE, opacity: d < 0.5 ? 1 : Math.max(0.12, 0.55 - d * 0.1), letterSpacing: -1 }}>
              {w}
            </div>
          );
        })}
        <Avatar />
      </Stage>
    );
  }

  // ---- 10. hero: the site's line with its marks ----
  if (t < S.exp) {
    const m1 = easeOut(span(t, S.hero + 0.15, S.hero + 0.45));
    const m2 = easeOut(span(t, S.hero + 0.75, S.hero + 1.05));
    const mark = (bg: string, p: number) => ({
      backgroundImage: `linear-gradient(${bg}, ${bg})`,
      backgroundSize: `${p * 100}% 100%`,
      backgroundRepeat: "no-repeat",
      padding: "0 14px",
      borderRadius: 10,
      color: INK,
    });
    return (
      <Stage bg={WHITE}>
        <Avatar x={CX - 560} />
        <div className="absolute text-[64px] leading-[1.25] font-medium" style={{ left: CX - 400, top: CY - 130, width: 1100, color: "rgba(10,10,10,0.5)", letterSpacing: -1.5 }}>
          <span style={{ color: INK }}>hey, I&apos;m Parth Arora.</span>
          <br />
          <span style={mark(YELLOW, m1)}>full-stack ai engineer</span>
          <br />
          shipping <span style={mark(PINK, m2)}>MVPs under a week.</span>
        </div>
      </Stage>
    );
  }

  // ---- 11. experience: quick flashes beside the avatar ----
  if (t < S.pulse) {
    const items = [
      ["01", "Founding Engineer", "ThoughtSol Infotech"],
      ["02", "HR-Assist", "RAG-based HR assistant"],
      ["03", "BSV-AI", "real-time voice pipeline"],
      ["04", "Super AI Visual Studio", "ThoughtSol"],
      ["05", "Team Shiksha", "open source"],
      ["06", "Dodo Payments", "billingSDK"],
    ] as const;
    const i = Math.min(items.length - 1, Math.floor((t - S.exp) / 0.25));
    const [n, title, sub] = items[i]!;
    return (
      <Stage bg={BLACK}>
        <Avatar x={CX - 400} />
        <Mono style={{ left: CX - 240, top: CY - 98, fontSize: 24, color: "#6F95FF" }}>{`experience ${n}/06`}</Mono>
        <div className="absolute text-[72px] font-semibold" style={{ left: CX - 240, top: CY - 58, color: WHITE, letterSpacing: -2, whiteSpace: "nowrap" }}>
          {title}
        </div>
        <div className="absolute text-[34px]" style={{ left: CX - 240, top: CY + 40, color: "rgba(255,255,255,0.55)" }}>
          {sub}
        </div>
      </Stage>
    );
  }

  // ---- 12. pulse: avatar alone, a blue ring goes out ----
  if (t < S.end) {
    const k = span(t, S.pulse, S.end);
    return (
      <Stage bg={BLACK}>
        {[0, 0.25].map((d) => {
          const p = easeOut(clamp01((k - d) / 0.75));
          const s = AV + p * 520;
          return <div key={d} className="absolute rounded-[30%]" style={{ left: CX - s / 2, top: CY - s / 2, width: s, height: s, border: `5px solid ${d ? BLUE : "#8FAEFF"}`, opacity: 1 - p }} />;
        })}
        <Avatar />
      </Stage>
    );
  }

  // ---- 13. end card: avatar steps left, the name types in, the domain underneath ----
  const slide = easeInOut(span(t, S.end, S.end + 0.45));
  const name = typed("Parth Arora", t, S.end + 0.45, 18);
  const url = easeOut(span(t, S.end + 1.2, S.end + 1.5));
  const caretOn = Math.floor(t * 2.5) % 2 === 0 || t < S.end + 1.2;
  return (
    <Stage bg={BLACK}>
      <Avatar x={mix(CX, CX - 300, slide)} size={AV} />
      <div className="absolute flex items-center text-[104px] font-semibold" style={{ left: CX - 160, top: CY - 80, height: 130, color: WHITE, letterSpacing: -3 }}>
        {name}
        <span className="ml-2 inline-block" style={{ width: 6, height: 96, background: BLUE, opacity: slide >= 1 && caretOn ? 1 : 0 }} />
      </div>
      <Mono style={{ left: CX - 154, top: CY + 62, fontSize: 30, color: "rgba(255,255,255,0.5)", opacity: url }}>partharora.in</Mono>
    </Stage>
  );
}

function Stage({ bg, children }: { bg: string; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: bg }}>
      {children}
    </div>
  );
}

declare global {
  interface Window {
    __seek?: (t: number) => Promise<void>;
    __duration?: number;
    __ready?: boolean;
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
    const isRender = new URLSearchParams(window.location.search).has("render");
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
    requestAnimationFrame(() => requestAnimationFrame(() => done()));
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
