"use client";

import { useEffect, useState } from "react";

/**
 * A light GitHub contribution graph for the preview card: plain elements, no per-cell animation, so it
 * opens instantly every time the card remounts. Data comes from /api/github-contributions (private
 * contributions included when a token is set on the server), else the public calendar.
 */

type Day = { date: string; count: number; level: number };

const WEEKS = 42; // what fits the 288px card at a readable size
const LEVEL_OPACITY = [0, 0.3, 0.52, 0.76, 1];

// One request per page load, shared by every mount (the tooltip card remounts on each open).
let request: Promise<Day[] | null> | null = null;
let result: Day[] | null | undefined;

async function fetchDays(username: string): Promise<Day[] | null> {
  const own = await fetch("/api/github-contributions").catch(() => null);
  if (own?.status === 200) {
    const data: { contributions?: Day[] } = await own.json();
    if (data.contributions?.length) return data.contributions;
  }
  const pub = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`).catch(() => null);
  if (!pub?.ok) return null;
  const days: Day[] = (await pub.json())?.contributions ?? [];
  // Columns are weeks, so start on a Sunday.
  const start = days.findIndex((d) => new Date(`${d.date}T00:00:00Z`).getUTCDay() === 0);
  return days.slice(Math.max(0, start));
}

/** Start loading early (e.g. when the icons mount), so the card has data on first open. */
export function preloadContributions(username: string) {
  request ??= fetchDays(username)
    .catch(() => null)
    .then((value) => (result = value));
  return request;
}

export function GitHubGraph({ username }: { username: string }) {
  const [days, setDays] = useState<Day[] | null | undefined>(result);

  useEffect(() => {
    if (result !== undefined) return;
    let active = true;
    void preloadContributions(username).then((value) => active && setDays(value));
    return () => {
      active = false;
    };
  }, [username]);

  const total = days?.reduce((sum, d) => sum + d.count, 0);
  const weeks: Day[][] = [];
  if (days) for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  const shown = weeks.slice(-WEEKS);

  return (
    // Same frame as the image previews: 1200 × 630, so every card is the same size.
    <span className="flex aspect-[1200/630] w-full flex-col justify-center gap-3 overflow-hidden rounded-lg bg-white px-3 dark:bg-black">
      <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
        {total === undefined ? "Loading contributions…" : `${total} contributions in the last year`}
      </span>
      <span className="flex gap-[2px]" aria-hidden>
        {(shown.length ? shown : Array.from({ length: WEEKS }, () => [] as Day[])).map((week, w) => (
          <span key={w} className="flex flex-col gap-[2px]">
            {Array.from({ length: 7 }, (_, d) => {
              const day = week[d];
              return (
                <span key={d} className="relative size-1 rounded-[1px] bg-neutral-900/[0.08] dark:bg-white/[0.1]">
                  {day && day.level > 0 && (
                    <span className="absolute inset-0 rounded-[1px] bg-[#39d353]" style={{ opacity: LEVEL_OPACITY[day.level] }} />
                  )}
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </span>
  );
}
