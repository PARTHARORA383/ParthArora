"use client";

import { ExpandableLayout } from "@/components/expandable-navbar";

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex justify-center">
      <main className="w-full max-w-[45rem] px-6 py-16">
        <div>{children}</div>
        <ExpandableLayout className="fixed bottom-5 left-1/2 -translate-x-1/2 rounded-3xl border-0 z-50 bg-foreground dark:bg-muted3" />
      </main>
    </div>
  );
}
