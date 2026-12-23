"use client";

import { usePathname } from "next/navigation";
import { SiteNav } from "@/components/site-nav";
import { cn } from "@/lib/utils";

export function PageShell({ children }: { children: React.ReactNode }) {
  // The home page uses the blue scheme (see `.home-blue` in globals.css); other pages stay on paper.
  const home = usePathname() === "/";
  return (
    <div className={cn("min-h-screen flex justify-center overflow-x-clip", home && "home-blue")}>
      <main className="relative w-full max-w-[45rem] px-6 pt-4 pb-16">
        {home && (
          <>
            {/* hairline guides down both sides of the content */}
            <span aria-hidden className="pointer-events-none absolute inset-y-0 left-6 w-px bg-white/15" />
            <span aria-hidden className="pointer-events-none absolute inset-y-0 right-6 w-px bg-white/15" />
          </>
        )}
        <SiteNav />
        <div className="pt-10">{children}</div>
      </main>
    </div>
  );
}
