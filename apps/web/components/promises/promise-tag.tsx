"use client";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { PromiseLoader } from "@/components/promises/promise-loader";
interface PromiseTagProps {
  icon: React.ReactNode;
  label: string;
  color?: string;
  promiseStatus: "resolved" | "rejected";
  time: number;
  className?: string;
}

export function PromiseTag({
  icon,
  label,
  color,
  promiseStatus,
  time,
  className,
}: PromiseTagProps) {
  return (
    <div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={cn(
          "flex items-center justify-between gap-1 rounded-md px-2 py-1",
          className,
        )}
      >
        <div className="flex items-center gap-1 ">
          <div className="">{icon}</div>
          <span className="text-base">{label}</span>
        </div>
        <PromiseLoader promiseStatus={promiseStatus} time={time} />
      </motion.div>
    </div>
  );
}
