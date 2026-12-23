import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Intro video",
  robots: { index: false, follow: false },
};

export default function IntroVideoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
