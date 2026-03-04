"use client";

import { useRouter } from "next/navigation";
import { RollOverText } from "@/components/roll-over-text";
import { ThemeToggle } from "@/components/theme-toggle";
export function Navbar() {
  const router = useRouter();
  return (
    <div>
      <div className="sticky max-w-2xl min-w-2xl h-12 rounded-xl flex items-center justify-between px-4">
        <div
          className="w-7 h-7 rounded-full bg-gradient-to-br from-color-ceramic-purple-300 to-ceramic-purple-500 active:scale-95 transition-tranform duration-200 cursor-pointer"
          onClick={() => {
            router.push("/");
          }}
        ></div>

        <div className="flex items-center gap-4">
          <RollOverText
            staggerDelay={0.08}
            href="/craft"
            className="text-base lg:text-lg"
          >
            Craft
          </RollOverText>
          <RollOverText
            staggerDelay={0.08}
            href="/work"
            className="text-base lg:text-lg"
          >
            Work
          </RollOverText>
        </div>
      </div>
    </div>
  );
}
