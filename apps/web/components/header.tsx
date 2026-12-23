"use client";
import { useEffect, useState } from "react";
import { motion, animate } from "motion/react";
import { cn } from "@/lib/utils";

export function Header({ heading, count, className }: { heading: string; count: number; className?: string }) {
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
      <h1 className={cn("text-xl font-medium shrink-0", className)}>{heading}</h1>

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
        className={cn("text-xl font-medium tabular-nums shrink-0", className)}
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
