import { profile } from "@/lib/profile";

export type ContributionDay = {
  date: string;
  count: number;
};

export type GithubFigures = {
  login: string;
  url: string;
  publicRepos: number;
  totalContributions: number;
  longestStreak: number;
  /** Oldest week first, seven days each, exactly as the calendar returns them. */
  weeks: ContributionDay[][];
  fetchedAt: string;
};

const ENDPOINT = "https://api.github.com/graphql";
const REVALIDATE_SECONDS = 21600; // 6h, per D-12.

const QUERY = /* GraphQL */ `
  query ($login: String!) {
    user(login: $login) {
      login
      url
      repositories(privacy: PUBLIC) {
        totalCount
      }
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }
`;

function loginOf(): string {
  return new URL(profile.github).pathname.replace(/\//g, "");
}

function longestStreakOf(weeks: ContributionDay[][]): number {
  let best = 0;
  let run = 0;
  for (const week of weeks) {
    for (const day of week) {
      run = day.count > 0 ? run + 1 : 0;
      if (run > best) best = run;
    }
  }
  return best;
}

/**
 * Server-only. Returns null when there is no token or GitHub cannot be
 * reached, so the section falls back to its labelled preview. Never throws,
 * so a GitHub outage cannot break the page build.
 */
export async function getGithubFigures(): Promise<GithubFigures | null> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "nilupul-portfolio",
      },
      body: JSON.stringify({ query: QUERY, variables: { login: loginOf() } }),
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const user = json?.data?.user;
    const calendar = user?.contributionsCollection?.contributionCalendar;
    if (!user || !calendar || !Array.isArray(calendar.weeks)) return null;
    const weeks: ContributionDay[][] = calendar.weeks.map(
      (week: { contributionDays: { date: string; contributionCount: number }[] }) =>
        week.contributionDays.map((day) => ({
          date: day.date,
          count: day.contributionCount,
        })),
    );
    return {
      login: user.login,
      url: user.url,
      publicRepos: user.repositories?.totalCount ?? 0,
      totalContributions: calendar.totalContributions ?? 0,
      longestStreak: longestStreakOf(weeks),
      weeks,
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
