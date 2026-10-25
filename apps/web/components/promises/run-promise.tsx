"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RunButtonProps {
  setState: React.Dispatch<React.SetStateAction<number>>;
  className?: string;
  disabled: boolean;
  children?: React.ReactNode;
}

export function RunButton({
  setState,
  className,
  disabled,
  children = "Run ",
}: RunButtonProps) {
  const handleClick = () => {
    setState(0);
  };

  return (
    <Button
      disabled={disabled}
      variant="outline"
      onClick={handleClick}
      className={cn("text-sm font-normal", className)}
    >
      {children}
    </Button>
  );
}
