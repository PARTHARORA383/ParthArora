"use client";

import { motion, useScroll, useTransform } from "motion/react";

export function ScrollIndicator() {
  const { scrollYProgress } = useScroll();

  const radius = 10;
  const circumference = 2 * Math.PI * radius;

  const strokeDashoffset = useTransform(
    scrollYProgress,
    [0, 1],
    [circumference, 0],
  );

  return (
    <div className="w-10 h-10 flex items-center justify-center">
      <svg viewBox="0 0 32 32" className="w-full h-full">
        {/* Background Ring */}
        <circle
          cx="16"
          cy="16"
          r={radius}
          strokeWidth="3"
          stroke="rgba(255,255,255,0.2)"
          fill="transparent"
        />

        {/* Animated Progress Ring */}
        <motion.circle
          cx="16"
          cy="16"
          r={radius}
          strokeWidth="3"
          stroke="white"
          fill="transparent"
          strokeDasharray={circumference}
          style={{ strokeDashoffset }}
          strokeLinecap="round"
          transform="rotate(-90 16 16)"
        />
      </svg>
    </div>
  );
}
