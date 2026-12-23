import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The hero avatar as the tab icon, with the same rounded-square corners.
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
  const avatar = await readFile(join(process.cwd(), "public/avatar.png"));
  const src = `data:image/png;base64,${avatar.toString("base64")}`;
  return new ImageResponse(
    <img src={src} width={64} height={64} style={{ borderRadius: 16 }} alt="" />,
    size,
  );
}
