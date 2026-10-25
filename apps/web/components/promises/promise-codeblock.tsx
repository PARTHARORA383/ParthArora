"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface PromiseCodeExecutionBlockProps {
  code: string;
  stepTime: number; // time per line
  className?: string;
}

export function PromiseCodeExecutionBlock({
  code,
  stepTime,
  className,
}: PromiseCodeExecutionBlockProps) {
  const lines = code.split("\n");
  const [activeLine, setActiveLine] = useState(1);

  useEffect(() => {
    let current = 1;

    const interval = setInterval(() => {
      current++;
      setActiveLine(current);

      if (current >= lines.length - 1) {
        clearInterval(interval);
      }
    }, stepTime);

    return () => clearInterval(interval);
  }, [stepTime, lines.length]);

  return (
    <div
      className={cn(
        "relative bg-black text-sm text-gray-200 p-4 rounded-md font-mono overflow-hidden",
        className,
      )}
    >
      {lines.map((line, index) => (
        <div key={index} className="relative">
          {/* Highlight bar */}
          {activeLine === index && (
            <motion.div
              layout
              className="absolute inset-0 bg-blue-500/20 rounded-sm"
              transition={{ duration: 0.3, ease: "easeIn" }}
            />
          )}

          <div className="relative z-10 px-2 py-1">
            <span className="text-gray-500 mr-3">{index + 1}</span>
            {line}
          </div>
        </div>
      ))}
    </div>
  );
}
