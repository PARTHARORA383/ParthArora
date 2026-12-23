import { ImageResponse } from "next/og";
import { FaGithub } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { SiX } from "react-icons/si";

/**
 * Open Graph style preview cards (1200 × 630) for the social links, shown in the hover tooltip on the
 * home page. /link-preview/github, /link-preview/x, /link-preview/email.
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
  email: {
    icon: MdEmail,
    bg: "#fcfaf6",
    fg: "#1c1917",
    muted: "#78716c",
    kicker: "Say hello",
    title: "partharora.dev@gmail.com",
    line: "Good ideas deserve good conversations.",
  },
} as const;

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const card = CARDS[name as keyof typeof CARDS];
  if (!card) return new Response("Not found", { status: 404 });
  const Icon = card.icon;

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
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <span style={{ fontSize: 84, fontWeight: 700, letterSpacing: -2 }}>{card.title}</span>
          <span style={{ fontSize: 40, color: card.muted }}>{card.line}</span>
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
