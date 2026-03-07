"use client";
import { useEffect, useState } from "react";
import { motion, useSpring, useTransform, animate } from "motion/react";
import { VideoPlayer } from "@/components/video-player";
import { NavigationBack } from "@/components/navigation-back-button";
const craftVideos = [
  {
    title: "Interactive Carousal",
    src: "/videos/craft1.mp4",
    href: "https://usefork.dev/docs/carousal01",
  },
  {
    title: "Hold To Delete",
    src: "/videos/craft2.mp4",
    href: "https://usefork.dev/docs/cool-buttons",
  },
  {
    title: "Parallax Images",
    src: "/videos/craft3.mp4",
    href: "https://usefork.dev/docs/parallax-images",
  },
  {
    title: "Side Navigation",
    src: "/videos/craft4.mp4",
    href: "https://usefork.dev/docs/side-navigation",
  },
  {
    title: "Stopwatch",
    src: "/videos/craft6.mp4",
    href: "https://usefork.dev/docs/stopwatch",
  },
  {
    title: "Hover Marquee ",
    src: "/videos/craft7.mp4",
    href: "https://usefork.dev/docs/text-hover-marquee",
  },
  {
    title: "Save Toggle",
    src: "/videos/craft8.mp4",
    href: "https://usefork.dev/docs/save-toggle",
  },
  {
    title: "Flip Card",
    src: "/videos/craft9.mp4",
    href: "https://usefork.dev/docs/flip-card-hover",
  },
];

export default function CraftPage() {
  return (
    <div className="px-4 py-10">
      <NavigationBack />
      <CraftHeader count={craftVideos.length} />

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 ">
        {craftVideos.map((video, index) => (
          <VideoPlayer
            key={index}
            src={video.src}
            title={video.title}
            href={video.href}
          />
        ))}
      </div>
    </div>
  );
}

function CraftHeader({ count }: { count: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(0, count, {
      duration: 0.8,
      ease: [0.2, 0, 0.1, 1], // fast sprint — snappy acceleration, hard stop
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [count]);

  return (
    <div className="flex items-center gap-3 mb-8">
      <h1 className="text-xl font-medium shrink-0">Craft</h1>

      {/* Line */}
      <svg
        className="flex-1 overflow-hidden"
        viewBox="0 0 100 2"
        preserveAspectRatio="none"
      >
        <line
          x1="0"
          y1="1"
          x2="100"
          y2="1"
          stroke="currentColor"
          strokeOpacity="0.15"
          strokeWidth="0.5"
        />
      </svg>
      {/* Animated count */}
      <motion.span
        className="text-xl font-medium tabular-nums shrink-0"
        style={{ color: "rgba(0,0,0,0.25)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {display}
      </motion.span>
    </div>
  );
}
