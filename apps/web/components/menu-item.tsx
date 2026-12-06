"use client";

import { cn } from "@/lib/utils";

type MenuItemProps = {
  icon?: React.ReactNode;
  children: React.ReactNode;
  isSelected?: boolean;
  isActive?: boolean;
  isCentered?: boolean;
  onSelect: () => void;
  onMouseEnter?: () => void;
};

export function MenuItem({
  icon,
  children,
  isSelected,
  isActive,
  isCentered,
  onSelect,
  onMouseEnter,
}: MenuItemProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onMouseEnter={onMouseEnter}
      className={cn(
        "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-white transition-colors text-left",
        isCentered && "flex-col justify-center gap-1 py-3 text-xs",
        isActive
          ? "bg-white/10"
          : isSelected
            ? "bg-white/5"
            : "hover:bg-white/5",
      )}
    >
      {icon}
      {children}
    </button>
  );
}
