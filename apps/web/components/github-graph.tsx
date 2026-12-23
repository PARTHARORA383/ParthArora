"use client";

import { useEffect, useState } from "react";
import { GitHubActivity, type Contribution } from "@/components/ui/github-activity";

/**
 * The GitHub contribution graph. Uses /api/github-contributions (private contributions included, when a
 * token is set on the server) and falls back to the public calendar otherwise.
 */
// One request per page load, shared by every mount (the tooltip card remounts on each open).
let request: Promise<Contribution[] | null> | null = null;
let result: Contribution[] | null | undefined;
function loadContributions() {
  request ??= fetch("/api/github-contributions")
    .then((res) => (res.status === 200 ? res.json() : null))
    .then((data: { contributions?: Contribution[] } | null) => (data?.contributions?.length ? data.contributions : null))
    .catch(() => null)
    .then((value) => (result = value));
  return request;
}

export function GitHubGraph({ username }: { username: string }) {
  const [contributions, setContributions] = useState<Contribution[] | null | undefined>(result);
  const checked = contributions !== undefined;

  useEffect(() => {
    if (result !== undefined) return;
    let active = true;
    void loadContributions().then((value) => active && setContributions(value));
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
        contributions={contributions ?? undefined}
        months={12}
        cellSize={4}
        className="rounded-none p-2.5 [&>p]:mb-3 [&>p]:px-0 [&>p]:text-sm"
        style={{ width: "100%" }}
      />
    </span>
  );
}
