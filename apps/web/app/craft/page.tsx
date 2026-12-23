"use client";
import { useEffect, useState } from "react";
import { motion, useSpring, useTransform, animate } from "motion/react";
import { VideoPlayer } from "@/components/video-player";
import { NavigationBack } from "@/components/navigation-back-button";
import { Header } from "@/components/header";

const craftVideos = [
  {
    title: "Interactive Carousal",
    src: "/videos/craft1.mp4",
    href: "https://ui.partharora.in/docs/carousal01",
  },
  {
    title: "Hold To Delete",
    src: "/videos/craft2.mp4",
    href: "https://ui.partharora.in/docs/cool-buttons",
  },
  {
    title: "Parallax Images",
    src: "/videos/craft3.mp4",
    href: "https://ui.partharora.in/docs/parallax-images",
  },
  {
    title: "Side Navigation",
    src: "/videos/craft4.mp4",
    href: "https://ui.partharora.in/docs/side-navigation",
  },
  {
    title: "Stopwatch",
    src: "/videos/craft6.mp4",
    href: "https://ui.partharora.in/docs/stopwatch",
  },
  {
    title: "Hover Marquee ",
    src: "/videos/craft7.mp4",
    href: "https://ui.partharora.in/docs/text-hover-marquee",
  },
  {
    title: "Save Toggle",
    src: "/videos/craft8.mp4",
    href: "https://ui.partharora.in/docs/save-toggle",
  },
  {
    title: "Flip Card",
    src: "/videos/craft9.mp4",
    href: "https://ui.partharora.in/docs/flip-card-hover",
  },
];

export default function CraftPage() {
  return (
    <div className="px-4 py-10">
      <NavigationBack />
      <Header count={craftVideos.length} heading={"Craft"} />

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
