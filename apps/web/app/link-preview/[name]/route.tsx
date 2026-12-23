import { ImageResponse } from "next/og";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { SiX } from "react-icons/si";

/**
 * Open Graph style preview cards (1200 × 630) for the social links, shown in the hover tooltip on the
 * home page. /link-preview/github, /link-preview/x, /link-preview/linkedin, /link-preview/email.
 */

const CARDS = {
  github: {
    icon: FaGithub,
    bg: "#0d1117",
    fg: "#f0f6fc",
    muted: "#8b949e",
    kicker: "github.com",
    title: "PARTHARORA383",
    line: "Code, experiments and open source.",
  },
  x: {
    icon: SiX,
    bg: "#000000",
    fg: "#ffffff",
    muted: "#71767b",
    kicker: "x.com",
    title: "@partharora9128",
    line: "Building in public, one post at a time.",
  },
  linkedin: {
    icon: FaLinkedin,
    bg: "#0a66c2",
    fg: "#ffffff",
    muted: "#cfe3f7",
    kicker: "linkedin.com/in/parth-arora-bbb747235",
    title: "Parth Arora",
    line: "Full-stack AI engineer. Let's connect.",
  },
  email: {
    icon: MdEmail,
    bg: "#fcfaf6",
    fg: "#1c1917",
    muted: "#78716c",
    kicker: "Say hello",
    title: "partharora3068@gmail.com",
    line: "Good ideas deserve good conversations.",
  },
} as const;

/**
 * The real share images, where the site has one: the page is read the way link-preview bots read it
 * and its og:image / twitter:image is served from here. Only these fixed pages are ever fetched.
 */
const REAL_OG: Record<string, string> = {
  x: "https://x.com/partharora9128",
};

/**
 * LinkedIn's share image is only the 200 × 200 profile photo, too small for the card, so its card is
 * drawn here with that photo and the page's own title.
 */
const LINKEDIN_PAGE = "https://www.linkedin.com/in/parth-arora-bbb747235/";

function metaContent(html: string, keys: string): string | undefined {
  const tag = html.match(new RegExp(`<meta[^>]+(?:property|name)="(?:${keys})"[^>]*>`, "i"))?.[0];
  return tag?.match(/content="([^"]+)"/i)?.[1]?.replace(/&amp;/g, "&");
}

async function readPage(page: string): Promise<string> {
  return fetch(page, {
    headers: { "User-Agent": "facebookexternalhit/1.1" },
    next: { revalidate: 86400 },
  })
    .then((res) => (res.ok ? res.text() : ""))
    .catch(() => "");
}

async function realOgImage(page: string): Promise<Response | null> {
  try {
    const src = metaContent(await readPage(page), "og:image|twitter:image");
    if (!src?.startsWith("https://")) return null;
    const image = await fetch(src, { next: { revalidate: 86400 } });
    const type = image.headers.get("content-type") ?? "";
    if (!image.ok || !type.startsWith("image/")) return null;
    return new Response(image.body, {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
    });
  } catch {
    return null;
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const real = REAL_OG[name] ? await realOgImage(REAL_OG[name]) : null;
  if (real) return real;

  // No real share image (or it could not be fetched): draw our own card.
  const card = CARDS[name as keyof typeof CARDS];
  if (!card) return new Response("Not found", { status: 404 });
  const Icon = card.icon;

  let photo: string | undefined;
  let title: string = card.title;
  let line: string = card.line;
  if (name === "linkedin") {
    const html = await readPage(LINKEDIN_PAGE);
    const src = metaContent(html, "og:image");
    if (src?.startsWith("https://media.licdn.com/")) photo = src;
    // "Parth Arora - ThoughtSol Infotech Ltd. | LinkedIn" → title and the workplace line.
    const [who, where] = (metaContent(html, "og:title") ?? "").replace(/\s*\|\s*LinkedIn\s*$/i, "").split(" - ");
    if (who?.trim()) title = who.trim();
    if (where?.trim()) line = where.trim();
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          backgroundColor: card.bg,
          color: card.fg,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <Icon size={96} color={card.fg} />
          <span style={{ fontSize: 40, color: card.muted }}>{card.kicker}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 44 }}>
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element -- rendered by next/og, not the browser
            <img src={photo} width={168} height={168} alt="" style={{ borderRadius: 999, border: `6px solid ${card.fg}` }} />
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <span style={{ fontSize: 84, fontWeight: 700, letterSpacing: -2 }}>{title}</span>
            <span style={{ fontSize: 40, color: card.muted }}>{line}</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 32, color: card.muted }}>
          <div style={{ width: 36, height: 36, borderRadius: 999, background: "linear-gradient(135deg, #bab0ff, #9280ff)" }} />
          Parth Arora · partharora.in
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400, immutable" } },
  );
}
