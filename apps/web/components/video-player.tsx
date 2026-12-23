"use client";

import React, { useEffect, useRef, useState, memo } from "react";
import { Loader } from "@/components/animate-ui/icons/loader";
import { IconTooltip } from "@/components/icon-tooltip";
import { ArrowUpRight } from "lucide-react";

interface VideoPlayerProps {
  src: string;
  className?: string;
  title?: string;
  href?: string;
}

/** /videos/craft1.mp4 → /videos/posters/craft1.jpg (made alongside the compressed videos). */
function posterFor(src: string) {
  return src.replace(/\/([^/]+)\.mp4$/, "/posters/$1.jpg");
}

/**
 * A craft clip: shows its poster frame, and only loads and plays the video while hovered. Leaving
 * pauses it, rewinds and brings the poster back, so the page downloads no video until asked.
 */
export const VideoPlayer = memo(function VideoPlayer({
  src,
  className = "",
  title,
  href,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // `activated` attaches the src on the first hover; after that the browser keeps it cached.
  const [activated, setActivated] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Runs after the render that attached the src, so the first hover can play too.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activated) return;
    if (hovering) {
      video.play().catch(() => {});
    } else {
      video.pause();
      video.currentTime = 0;
    }
  }, [hovering, activated]);

  const start = () => {
    setHovering(true);
    setActivated(true);
  };

  const stop = () => {
    setHovering(false);
    setPlaying(false);
  };

  return (
    <div className={`rounded ${className}`} onPointerEnter={start} onPointerLeave={stop}>
      <div className="relative overflow-hidden rounded-2xl border aspect-video bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element -- small pre-sized poster, no optimisation needed */}
        <img src={posterFor(src)} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />

        <video
          ref={videoRef}
          src={activated ? src : undefined}
          muted
          loop
          playsInline
          preload="none"
          onPlaying={() => setPlaying(true)}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-300 ${
            hovering && playing ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Only while the first load is under way. */}
        {hovering && !playing && (
          <div className="absolute right-3 bottom-3 rounded-full bg-background/80 p-1.5 backdrop-blur">
            <Loader size={16} animate />
          </div>
        )}
      </div>
      <div className="flex items-center justify-between  transition-all duration-200 rounded-xl px-3 py-1.5">
        <span className="text-foreground font-medium ">{title}</span>
        <IconTooltip
          icon={<ArrowUpRight size={20} />}
          text="See components"
          href={href}
          position="left"
        />
      </div>
    </div>
  );
});

VideoPlayer.displayName = "VideoPlayer";
