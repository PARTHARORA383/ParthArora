"use client";

import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect, ReactNode } from "react";
import { ScrollIndicator } from "@/components/scroll-indicator";
import { ThemeToggle } from "@/components/theme-toggle";
import { Navbar } from "@/components/navbar";
import { ChevronUp, TableOfContents } from "lucide-react";
import { RollOverText } from "@/components/roll-over-text";
import { createPortal } from "react-dom";

type ExpandableLayoutProps = {
  closedSize?: { width: number; height: number };
  openSize?: { width: number; height: number };
  className?: string;
};

export function ExpandableLayout({
  closedSize = { width: 300, height: 45 },
  openSize = { width: 420, height: 300 },
  className = "",
}: ExpandableLayoutProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const overlay =
    typeof window !== "undefined"
      ? createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                key="overlay"
                initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
                animate={{
                  opacity: 1,
                  backdropFilter: "blur(12px)",
                }}
                exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
                transition={{ duration: 0.35 }}
                className="fixed inset-0 z-40 bg-black/20 pointer-events-none"
              />
            )}
          </AnimatePresence>,
          document.body,
        )
      : null;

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
      className={`overflow-hidden cursor-pointer select-none  ${className}`}
    >
      {overlay}
      <motion.div
        initial={false}
        animate={{ opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="h-full w-full flex items-center justify-center overflow-hidden"
      >
        <div className="flex flex-col gap-1">
          <RollOverText className="text-white text-4xl font-medium" href="/">
            HOME
          </RollOverText>
          <RollOverText
            className="text-white text-4xl font-medium"
            href="/craft"
          >
            CRAFT
          </RollOverText>
          <RollOverText
            className="text-white text-4xl font-medium"
            href="/work"
          >
            WORK
          </RollOverText>
        </div>
      </motion.div>

      <div
        className={`absolute bottom-0.5 left-1 flex items-center justify-between w-full gap-2 text-white border-t ${isOpen ? "border-border/20" : "border-transparent"} transition-opacity duration-200`}
      >
        <div className="flex items-center gap-2 w-full">
          <ScrollIndicator />
          Parth Arora
          {/*<motion.span
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            className="mt-1"
          >
            <ChevronUp size={18} />
          </motion.span>*/}
        </div>
        <div className="flex items-center text-sm rounded-full">
          <kbd>⌘</kbd>
        </div>
        <div className="flex items-center  text-base  rounded-full mr-3">
          <kbd>K</kbd>
        </div>

        <motion.div></motion.div>
      </div>
    </motion.div>
  );
}
