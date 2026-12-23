/**
 * The contribution calendar for the last year, read from GitHub's GraphQL API with the owner's own
 * token (GITHUB_TOKEN), so private contributions are counted too (as counts only, no repo details).
 * Without a token it answers 204 and the graph falls back to the public calendar.
 *
 * The token never reaches the browser: only dates and counts are returned. Cached for an hour.
 */

const LOGIN = "partharora383";

const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

const LEVEL: Record<string, number> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

type Day = { date: string; contributionCount: number; contributionLevel: string };

export const revalidate = 3600;

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return new Response(null, { status: 204 });

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
    next: { revalidate },
  });
  if (!res.ok) return new Response(null, { status: 204 });

  const json = await res.json();
  const calendar = json?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) return new Response(null, { status: 204 });

  // Weeks start on Sunday, which is what the graph expects.
  const contributions = (calendar.weeks as { contributionDays: Day[] }[]).flatMap((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVEL[day.contributionLevel] ?? 0,
    })),
  );

  return Response.json(
    { total: calendar.totalContributions as number, contributions },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}
