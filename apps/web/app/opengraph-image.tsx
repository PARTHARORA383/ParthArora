import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The share card, laid out like the hero: avatar, name, then one line on what I do.
export const alt = "Parth Arora, full-stack AI engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const avatar = await readFile(join(process.cwd(), "public/avatar.png"));
  const src = `data:image/png;base64,${avatar.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 110px",
        background: "#ffffff",
        color: "#0a0a0a",
      }}
    >
      <img src={src} width={150} height={150} style={{ borderRadius: 40 }} alt="" />

      <div style={{ display: "flex", marginTop: 44, fontSize: 68, letterSpacing: -1.5 }}>
        hey, I&apos;m parth arora.
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          marginTop: 18,
          fontSize: 42,
          lineHeight: 1.4,
          color: "rgba(10,10,10,0.55)",
        }}
      >
        <span
          style={{ background: "#fef08a", color: "#0a0a0a", padding: "0 10px", borderRadius: 6, marginRight: 12 }}
        >
          full-stack ai engineer
        </span>
        <span style={{ marginRight: 12 }}>shipping polished</span>
        <span style={{ background: "#f5d0fe", color: "#0a0a0a", padding: "0 10px", borderRadius: 6 }}>
          MVPs under a week.
        </span>
      </div>

      <div style={{ display: "flex", marginTop: 56, fontSize: 30, color: "rgba(10,10,10,0.45)" }}>partharora.in</div>
    </div>,
    size,
  );
}
