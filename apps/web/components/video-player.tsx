"use client";

import React, { useRef, useEffect, useState, memo } from "react";
import { Loader } from "@/components/animate-ui/icons/loader";
import { motion } from "motion/react";
import { IconTooltip } from "@/components/icon-tooltip";
import { ArrowUpRight } from "lucide-react";

interface VideoPlayerProps {
  src: string;
  className?: string;
  title?: string;
  href?: string;
}

export const VideoPlayer = memo(function VideoPlayer({
  src,
  className = "",
  title,
  href,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;

    if (!container || !video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      {
        threshold: 0.4,
      },
    );

    observer.observe(container);

    // ✅ Immediately check visibility on mount
    const rect = container.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.6 && rect.bottom > 0;

    if (inView) {
      setIsVisible(true);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={`rounded ${className}`}>
      <div className="relative overflow-hidden rounded-2xl border aspect-video bg-muted">
        {/* Loader */}
        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            {/*<div className="h-6 w-6 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>*/}
            <motion.div
              animate={{ opacity: isLoaded ? 0 : 1 }}
              transition={{ duration: 0.3 }}
            >
              {/*<Loader animate size={25} />*/}
              <VideoLoader text="Loading Video" />
            </motion.div>
          </div>
        )}

        <video
          ref={videoRef}
          src={isVisible ? src : undefined}
          muted
          loop
          playsInline
          preload="none"
          style={{ willChange: "opacity" }}
          onLoadedData={() => setIsLoaded(true)}
          className={`w-full h-full object-cover transition-all duration-500
            ${isLoaded ? "opacity-100" : "opacity-0"}`}
        />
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

function VideoLoader({ text }: { text: string }) {
  return (
    <motion.div
      className=" relative flex items-center gap-2"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      {/* Spinner */}
      <Loader size={20} animate />

      {/* Shimmer text — glare clipped to glyphs only */}
      <motion.div className="text-sm font-medium select-none text-foreground/50">
        {text}
      </motion.div>
    </motion.div>
  );
}
