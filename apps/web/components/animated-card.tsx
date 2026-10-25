"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { createContext, useContext, useState } from "react";

interface CardContextType {
  isOpen: boolean;
}

const CardContext = createContext<CardContextType | null>(null);

function useCard() {
  const context = useContext(CardContext);
  if (!context)
    throw new Error("AnimatedCard components must be inside AnimatedCard");
  return context;
}

interface AnimatedCardProps {
  href?: string;
  target?: boolean;
  className?: string;
  height?: number;
  children: React.ReactNode;
}

function AnimatedCard({
  href,
  target,
  className,
  height,
  children,
}: AnimatedCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  const playDrop = () => {
    const drop = new Audio("/audio/click.mp3");
    drop.volume = 1;
    drop.play().catch(() => {});
  };

  const isMobile = () => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  };
  const content = (
    <motion.div
      layout
      onMouseEnter={() => {
        if (!isMobile()) setIsOpen(true);
      }}
      onMouseLeave={() => {
        if (!isMobile()) setIsOpen(false);
      }}
      initial={false}
      animate={{ height: isOpen ? (height ?? 70) : 45 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className={cn(
        "relative rounded-md px-4 py-2 cursor-pointer overflow-hidden hover:bg-muted3 transition-colors",
        className,
      )}
      onClick={() => {
        playDrop();
      }}
    >
      <CardContext.Provider value={{ isOpen }}>{children}</CardContext.Provider>
    </motion.div>
  );

  if (href) {
    return (
      <a
        href={href}
        target={target ? "_blank" : "_self"}
        rel={target ? "noopener noreferrer" : undefined}
        className="block"
      >
        {content}
      </a>
    );
  }

  return content;
}

function AnimatedCardHeader({
  className,
  children,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      {children}
    </div>
  );
}

function AnimatedCardDescription({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  const { isOpen } = useCard();

  return (
    <motion.div
      initial={false}
      animate={{
        opacity: isOpen ? 1 : 0,
        y: 0,
      }}
      transition={{
        duration: 0.3,
        delay: 0.2,
      }}
      className={cn("text-base text-muted-foreground", className)}
      style={{
        pointerEvents: isOpen ? "auto" : "none",
      }}
    >
      {children}
    </motion.div>
  );
}

function AnimatedCardBody({ children }: { children?: React.ReactNode }) {
  return <div className="flex flex-col gap-1">{children}</div>;
}

function AnimatedCardDate({ children }: { children?: React.ReactNode }) {
  const { isOpen } = useCard();

  return (
    <motion.div
      initial={false}
      animate={{ opacity: isOpen ? 1 : 0 }}
      transition={{ duration: 0.3 }}
      className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
    >
      {children}
    </motion.div>
  );
}

export {
  AnimatedCard,
  AnimatedCardBody,
  AnimatedCardDate,
  AnimatedCardDescription,
  AnimatedCardHeader,
};
