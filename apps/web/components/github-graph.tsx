"use client";

import { useEffect, useState } from "react";
import { GitHubActivity, type Contribution } from "@/components/ui/github-activity";

/**
 * The GitHub contribution graph. Uses /api/github-contributions (private contributions included, when a
 * token is set on the server) and falls back to the public calendar otherwise.
 */
export function GitHubGraph({ username }: { username: string }) {
  const [contributions, setContributions] = useState<Contribution[]>();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/github-contributions")
      .then((res) => (res.status === 200 ? res.json() : null))
      .then((data: { contributions: Contribution[] } | null) => {
        if (active && data?.contributions?.length) setContributions(data.contributions);
      })
      .catch(() => {})
      .finally(() => active && setChecked(true));
    return () => {
      active = false;
    };
  }, []);

  // Wait for our own answer before letting the component fetch the public calendar itself.
  return (
    // Same frame as the image previews: 1200 × 630, so every tooltip is the same size.
    <span className="flex aspect-[1200/630] w-full items-center overflow-hidden rounded-lg bg-white dark:bg-black">
      <GitHubActivity
        username={checked && !contributions ? username : undefined}
        contributions={contributions}
        months={12}
        cellSize={4}
        className="rounded-none p-2.5 [&>p]:mb-3 [&>p]:px-0 [&>p]:text-sm"
        style={{ width: "100%" }}
      />
    </span>
  );
}
