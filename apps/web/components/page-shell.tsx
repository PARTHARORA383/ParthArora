"use client";

import { usePathname } from "next/navigation";
import { ExpandableLayout } from "@/components/expandable-navbar";
import { cn } from "@/lib/utils";

export function PageShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isFullWidth = pathname?.startsWith("/task-board") ?? false;

  return (
    <div className="min-h-screen flex justify-center">
      <main
        className={cn(
          "w-full px-6",
          isFullWidth ? "max-w-none pt-6 pb-16" : "max-w-[40rem] py-16",
        )}
      >
        <div>{children}</div>
        <ExpandableLayout className="fixed bottom-5 left-1/2 -translate-x-1/2 rounded-3xl border-0 z-50 bg-foreground dark:bg-muted3" />
      </main>
    </div>
  );
}
