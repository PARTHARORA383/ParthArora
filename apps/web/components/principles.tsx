/**
 * A full-bleed blue band: a two-line staggered heading (white, then a lighter blue line set in), then
 * three numbered columns, each with a dotted line illustration, a title and a short note. Hairline guides
 * run down both sides of the content.
 */

const BLUE = "#1442E6";
const LIGHT = "#8FAEFF";

const PRINCIPLES = [
  {
    title: "Design systems first",
    body: "Tokens, components and rules before screens. Consistency is what lets a product move fast.",
    art: <DotGlobe />,
  },
  {
    title: "Interactions that feel alive",
    body: "Motion, feedback and the small details are where software earns trust. I sweat them.",
    art: <DotGrid />,
  },
  {
    title: "Ship, then sharpen",
    body: "Get it in front of people early, then make it a little better every single day.",
    art: <DotLines />,
  },
];

export function Principles() {
  return (
    <section
      aria-labelledby="principles-heading"
      className="relative left-1/2 my-16 w-screen -translate-x-1/2 overflow-hidden text-white"
      style={{ backgroundColor: BLUE }}
    >
      <div className="relative mx-auto max-w-6xl px-6 py-20 md:px-10 md:py-28">
        {/* hairline guides down both sides */}
        <span aria-hidden className="absolute inset-y-0 left-6 w-px bg-white/15 md:left-10" />
        <span aria-hidden className="absolute inset-y-0 right-6 w-px bg-white/15 md:right-10" />

        <h2 id="principles-heading" className="px-6 text-3xl leading-tight font-medium tracking-tight md:px-10 md:text-5xl">
          <span className="block md:pl-[22%]">Principles I build by</span>
          <span className="block md:pl-[38%]" style={{ color: LIGHT }}>
            on every single product
          </span>
        </h2>

        <div className="mt-16 grid md:mt-24 md:grid-cols-3">
          {PRINCIPLES.map((p, i) => (
            <div key={p.title} className={`flex flex-col px-6 py-8 md:px-8 md:py-0 ${i > 0 ? "border-t border-white/15 md:border-t-0 md:border-l" : ""}`}>
              <span className="text-sm text-white/60 tabular-nums">0{i + 1}</span>
              <div className="flex h-56 items-center justify-center md:h-72">{p.art}</div>
              <h3 className="text-base font-medium">{p.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-white/80">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** A dotted sphere: points on a sphere, the far side faded out, the bottom dissolving into the blue. */
function DotGlobe() {
  const dots: { x: number; y: number; r: number; o: number }[] = [];
  const n = 900;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const tilt = 0.45;
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;
    // tip the sphere toward us a little
    const y2 = y * Math.cos(tilt) - z * Math.sin(tilt);
    const z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
    if (z2 < 0) continue;
    const fadeBottom = Math.min(1, Math.max(0, (0.55 - y2) / 0.9 + 0.2));
    dots.push({ x: 100 + x * 92, y: 100 - y2 * 92, r: 0.55 + z2 * 0.75, o: (0.25 + z2 * 0.75) * fadeBottom });
  }
  return (
    <svg viewBox="0 0 200 200" className="h-full max-h-56 w-auto" aria-hidden>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x.toFixed(2)} cy={d.y.toFixed(2)} r={d.r.toFixed(2)} fill="#fff" opacity={d.o.toFixed(2)} />
      ))}
    </svg>
  );
}

/** A dotted grid with a few points and a short diagonal: steady progress. */
function DotGrid() {
  const cols = 7;
  const rows = 5;
  const s = 28;
  const w = cols * s;
  const h = rows * s;
  return (
    <svg viewBox={`-4 -4 ${w + 8} ${h + 8}`} className="w-full max-w-[220px]" aria-hidden>
      <g stroke="#fff" strokeOpacity={0.75} strokeWidth={1} strokeDasharray="1.5 2.5" fill="none">
        {Array.from({ length: cols + 1 }, (_, i) => (
          <line key={`v${i}`} x1={i * s} y1={0} x2={i * s} y2={h} />
        ))}
        {Array.from({ length: rows + 1 }, (_, i) => (
          <line key={`h${i}`} x1={0} y1={i * s} x2={w} y2={i * s} />
        ))}
      </g>
      <line x1={0} y1={h} x2={s * 0.8} y2={h - s * 0.8} stroke="#fff" strokeWidth={1.2} />
      {[
        [1, 4],
        [2, 4],
        [3, 3],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx! * s} cy={cy! * s} r={3.2} fill="#fff" />
      ))}
    </svg>
  );
}

/** Dotted rows with one solid stretch: the work already shipped. */
function DotLines() {
  const rows = 8;
  const w = 240;
  return (
    <svg viewBox={`0 0 ${w} ${rows * 13}`} className="w-full max-w-[260px]" aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <line key={i} x1={0} y1={i * 13 + 2} x2={w} y2={i * 13 + 2} stroke="#fff" strokeOpacity={0.75} strokeDasharray="1.5 2.5" />
      ))}
      <line x1={0} y1={4 * 13 + 2} x2={48} y2={4 * 13 + 2} stroke="#fff" strokeWidth={1.5} />
    </svg>
  );
}
