"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Contrast } from "@/components/animate-ui/icons/contrast";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "dark" : "light")}
      className=""
    >
      <Contrast animateOnHover />
    </button>
  );
}
