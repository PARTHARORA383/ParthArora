import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The share card, laid out like the hero: avatar, name and role.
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

      <div style={{ display: "flex", marginTop: 22 }}>
        <span style={{ background: "#fef08a", padding: "2px 14px", borderRadius: 8, fontSize: 48 }}>
          Full-stack AI Engineer
        </span>
      </div>
    </div>,
    size,
  );
}
