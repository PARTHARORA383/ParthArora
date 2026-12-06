"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useExpandableCard } from "@/components/expandable-card-context";

type ExpandableCardBodyProps = {
  children?: React.ReactNode;
  className?: string;
};

export function ExpandableCardBody({
  children,
  className,
}: ExpandableCardBodyProps) {
  const { isOpen } = useExpandableCard();

  return (
    <motion.div
      initial={false}
      animate={{ opacity: isOpen ? 1 : 0 }}
      transition={{ duration: 0.3 }}
      style={{ pointerEvents: isOpen ? "auto" : "none" }}
      className={cn("w-full min-h-0 overflow-hidden", className)}
    >
      {children}
    </motion.div>
  );
}
