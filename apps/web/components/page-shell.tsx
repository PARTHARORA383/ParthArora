"use client";

import { SiteNav } from "@/components/site-nav";

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex justify-center overflow-x-clip">
      <main className="w-full max-w-[45rem] px-6 pt-4 pb-16">
        <SiteNav />
        <div className="pt-10">{children}</div>
      </main>
    </div>
  );
}
