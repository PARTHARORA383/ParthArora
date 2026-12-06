"use client";

import { cn } from "@/lib/utils";

type ExpandableCardHeaderProps = React.ComponentPropsWithoutRef<"div"> & {
  children?: React.ReactNode;
  className?: string;
};

export function ExpandableCardHeader({
  children,
  className,
  ...props
}: ExpandableCardHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 shrink-0",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
