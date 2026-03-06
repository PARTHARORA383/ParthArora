"use client";

import React, { useRef, useEffect, memo } from "react";

interface VideoPlayerProps {
  src: string;
  title?: string;
  className?: string;
}

export const VideoPlayer = memo(function VideoPlayer({
  src,
  className = "",
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof window === "undefined") return;

    let observer: IntersectionObserver | null = null;

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const [entry] = entries;

          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        },
        { threshold: 0.4 },
      );

      observer.observe(video);
    }

    return () => {
      observer?.disconnect();
    };
  }, []);

  const handleHover = () => {
    videoRef.current?.play().catch(() => {});
  };

  return (
    <div className={`rounded ${className}`}>
      <div className="relative overflow-hidden rounded-xl border aspect-video">
        <video
          ref={videoRef}
          src={src}
          muted
          loop
          autoPlay
          playsInline
          preload="metadata"
          onMouseEnter={handleHover}
          className="w-full h-full object-cover rounded-xl"
        />
      </div>
    </div>
  );
});

VideoPlayer.displayName = "VideoPlayer";
