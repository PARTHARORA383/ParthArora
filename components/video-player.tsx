"use client";

import React, { useRef, useEffect, useState, memo } from "react";

interface VideoPlayerProps {
  src: string;
  className?: string;
}

export const VideoPlayer = memo(function VideoPlayer({
  src,
  className = "",
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const video = videoRef.current;

        if (entry.isIntersecting) {
          setIsVisible(true);
          video?.play().catch(() => {});
        } else {
          video?.pause();
        }
      },
      {
        threshold: 0.4,
        // preload before entering view
      },
    );

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={`rounded ${className}`}>
      <div className="relative overflow-hidden rounded-xl border aspect-video bg-gray-100">
        {/* Loader */}
        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-6 w-6 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        <video
          ref={videoRef}
          src={isVisible ? src : undefined}
          muted
          loop
          playsInline
          preload="none"
          onLoadedData={() => setIsLoaded(true)}
          className={`w-full h-full object-cover transition-all duration-500
          ${isLoaded ? "blur-0 scale-100" : "blur-md"}`}
        />
      </div>
    </div>
  );
});

VideoPlayer.displayName = "VideoPlayer";
