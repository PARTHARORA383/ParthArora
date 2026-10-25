"use client";

import { ReactNode, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

type Position = "top" | "bottom" | "left" | "right";

interface IconTooltipProps {
  icon: ReactNode;
  text: string;
  href?: string;
  position?: Position;
  className?: string;
}

export function IconTooltip({
  icon,
  text,
  href,
  position = "top",
  className,
}: IconTooltipProps) {
  const [hovered, setHovered] = useState(false);

  const Wrapper = href ? "a" : "div";

  const positionStyles: Record<Position, string> = {
    top: "bottom-full mb-3 left-1/2 -translate-x-1/2",
    bottom: "top-full mt-3 left-1/2 -translate-x-1/2",
    left: "right-full mr-3 top-1/2 -translate-y-1/2",
    right: "left-full ml-3 top-1/2 -translate-y-1/2",
  };

  const animation: Record<Position, any> = {
    top: {
      initial: { opacity: 0, scaleY: 0, originY: 1 },
      animate: { opacity: 1, scaleY: 1, originY: 1 },
      exit: { opacity: 0, scaleY: 0, originY: 1 },
    },
    bottom: {
      initial: { opacity: 0, scaleY: 0, originY: 0 },
      animate: { opacity: 1, scaleY: 1, originY: 0 },
      exit: { opacity: 0, scaleY: 0, originY: 0 },
    },
    left: {
      initial: { opacity: 0, scaleX: 0, originX: 1 },
      animate: { opacity: 1, scaleX: 1, originX: 1 },
      exit: { opacity: 0, scaleX: 0, originX: 1 },
    },
    right: {
      initial: { opacity: 0, scaleX: 0, originX: 0 },
      animate: { opacity: 1, scaleX: 1, originX: 0 },
      exit: { opacity: 0, scaleX: 0, originX: 0 },
    },
  };

  return (
    <Wrapper
      href={href}
      target={href ? "_blank" : undefined}
      rel="noopener noreferrer"
      className={cn(
        "relative flex items-center justify-center hover:bg-muted3 transition-all duration-200  p-1.5 rounded-md cursor-pointer",
        className,
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {icon}

      <AnimatePresence>
        {hovered && (
          <motion.div
            {...animation[position]}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className={cn(
              "absolute z-50 px-2 py-1 bg-muted text-xs rounded-md border  backdrop-blur-md shadow-lg whitespace-nowrap",
              positionStyles[position],
            )}
          >
            {text}
          </motion.div>
        )}
      </AnimatePresence>
    </Wrapper>
  );
}
