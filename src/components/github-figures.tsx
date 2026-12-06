import { getGithubFigures, type GithubFigures } from "@/lib/github";
import { profile } from "@/lib/profile";
import styles from "./github-figures.module.css";

/** Split the nonzero days into quartiles so the grid uses our own ramp. */
function levelsOf(weeks: GithubFigures["weeks"]): Map<string, number> {
  const counts = weeks
    .flat()
    .map((day) => day.count)
    .filter((count) => count > 0)
    .sort((a, b) => a - b);
  const at = (q: number) => counts[Math.min(counts.length - 1, Math.floor(counts.length * q))] ?? 1;
  const [q1, q2, q3] = [at(0.25), at(0.5), at(0.75)];
  const levels = new Map<string, number>();
  for (const day of weeks.flat()) {
    levels.set(
      day.date,
      day.count <= 0 ? 0 : day.count <= q1 ? 1 : day.count <= q2 ? 2 : day.count <= q3 ? 3 : 4,
    );
  }
  return levels;
}

function ageOf(iso: string): string {
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const displayHandle = new URL(profile.github).pathname.replace(/^\//, "");

export async function GithubFigures() {
  const figures = await getGithubFigures();
  const levels = figures ? levelsOf(figures.weeks) : null;
  const stats = [
    { label: "Public repositories", value: figures ? String(figures.publicRepos) : "—" },
    {
      label: "Contributions · 12 months",
      value: figures ? figures.totalContributions.toLocaleString("en-US") : "—",
    },
    {
      label: "Longest day streak",
      value: figures ? `${figures.longestStreak}d` : "—",
    },
  ];

  return (
    <section id="github" className={styles.section} aria-labelledby="github-title">
      <div className={`shell ${styles.inner}`}>
        <div className={styles.head}>
          <h2 id="github-title" className={styles.title}>
            GitHub
          </h2>
          <p className={styles.note}>
            {figures ? `Updated ${ageOf(figures.fetchedAt)}.` : "Live figures need a server token — structure preview."}
          </p>
        </div>
        <dl className={styles.stats}>
          {stats.map((stat) => (
            <div key={stat.label} className={styles.stat}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
        {figures && levels ? (
          <figure
            className={styles.graph}
            role="img"
            aria-label={`${figures.totalContributions.toLocaleString("en-US")} contributions in the last 12 months`}
          >
            <div className={styles.weeks}>
              {figures.weeks.map((week, index) => (
                <div key={week[0]?.date ?? index} className={styles.week}>
                  {week.map((day) => (
                    <span
                      key={day.date}
                      className={styles.day}
                      data-level={levels.get(day.date) ?? 0}
                      title={`${day.count} on ${day.date}`}
                    />
                  ))}
                </div>
              ))}
            </div>
            <figcaption className="visually-hidden">
              Weekly contribution activity for {figures.login} over the last 12 months.
            </figcaption>
          </figure>
        ) : null}
        <p className={styles.more}>
          <a href={profile.github} rel="me noopener" target="_blank">
            github.com/{displayHandle}
          </a>
        </p>
      </div>
    </section>
  );
}
