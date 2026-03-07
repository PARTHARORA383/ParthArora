"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { PromiseTag } from "@/components/promises/promise-tag";
import { ReactNode } from "react";
import React from "react";
import { cn } from "@/lib/utils";
export interface PromiseArray {
  label: string;
  icon: ReactNode;
  color: string;
  promiseStatus: "resolved" | "rejected";
  time: number;
}

interface PromiseIllustrationProps {
  promiseArray: PromiseArray[];
  step: number;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  className?: string;
  runKey: number;
}

export function PromiseIllustration({
  promiseArray,
  step,
  setStep,
  className,
  runKey,
}: PromiseIllustrationProps) {
  const [isFailed, setIsFailed] = useState(false);

  const failureIndex = promiseArray.findIndex(
    (item) => item.promiseStatus === "rejected",
  );

  const maxVisibleStep =
    failureIndex !== -1 ? Math.min(step, failureIndex) : step;

  return (
    <div className="w-full">
      <div
        className={cn(
          "bg-muted2 border p-4 rounded-md min-h-[10rem] w-full",
          className,
        )}
      >
        <div className="flex flex-col gap-3 w-full">
          {promiseArray.slice(0, maxVisibleStep + 1).map((promise, index) => (
            <PromiseTag
              key={promise.label}
              label={promise.label}
              icon={promise.icon}
              color={promise.color}
              promiseStatus={promise.promiseStatus}
              time={promise.time}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
