"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { PillButton } from "ui/components/pill-button";
import { cn } from "@/lib/utils";

const LINKS = [
  { name: "Experience", href: "/experience" },
  { name: "Craft", href: "/craft" },
  { name: "Contact", href: "/contact-us" },
];

/**
 * The site's top bar, on every page (root layout → PageShell): initials on the left, links and the theme
 * switch on the right, in the page flow.
 */
export function SiteNav() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header className="flex h-14 items-center justify-between gap-4 px-4">
      <Link href="/" aria-label="Parth Arora, home" className="text-[15px] font-semibold tracking-tight">
        PA
      </Link>

      <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
        {LINKS.map((link) => {
          const active = pathname.startsWith(link.href);
          return (
            <Link
              key={link.name}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-full px-2.5 py-1 text-sm transition-colors",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {link.name}
            </Link>
          );
        })}
        <PillButton
          variant="secondary"
          size="icon"
          aria-label="Toggle theme"
          className="ml-1"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <Sun className="hidden dark:block" />
          <Moon className="dark:hidden" />
        </PillButton>
      </nav>
    </header>
  );
}
