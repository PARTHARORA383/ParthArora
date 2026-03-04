"use client";

import { motion } from "motion/react";
import { useState, ReactNode } from "react";
import { ScrollIndicator } from "@/components/scroll-indicator";
import { ThemeToggle } from "@/components/theme-toggle";
import { Navbar } from "@/components/navbar";

type ExpandableLayoutProps = {
  closedSize?: { width: number; height: number };
  openSize?: { width: number; height: number };
  className?: string;
};

export function ExpandableLayout({
  closedSize = { width: 480, height: 44 },
  openSize = { width: 600, height: 300 },
  className = "",
}: ExpandableLayoutProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      layout
      onClick={() => setIsOpen(!isOpen)}
      initial={closedSize}
      animate={isOpen ? openSize : closedSize}
      transition={{
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`overflow-hidden cursor-pointer ${className}`}
    >
      <motion.div
        initial={false}
        animate={{ opacity: isOpen ? 1 : 0 }}
      ></motion.div>

      <div className="absolute bottom-0 flex items-center justify-between w-full gap-2 ">
        <div className="flex items-center gap-3">
          <ScrollIndicator />
          Parth Arora
        </div>
      </div>
    </motion.div>
  );
}
