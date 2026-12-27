import { hasCv, cvPath } from "@/lib/cv";
import { profile, type TechGroup } from "@/lib/profile";
import styles from "./about.module.css";

function TechIcon({ group }: { group: string }) {
  const common = {
    width: 14,
    height: 14,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "square" as const,
    "aria-hidden": true,
    focusable: false,
  };
  if (group === "Languages") {
    return (
      <svg {...common} aria-hidden="true">
        <path d="M5.5 4.5 2 8l3.5 3.5" />
        <path d="M10.5 4.5 14 8l-3.5 3.5" />
        <path d="M9.2 3.2 6.8 12.8" />
      </svg>
    );
  }
  if (group === "Web frameworks") {
    return (
      <svg {...common} aria-hidden="true">
        <path d="M8 2.2 14 5.2 8 8.2 2 5.2Z" />
        <path d="m2.2 8.2 5.8 3 5.8-3" />
        <path d="m2.2 11 5.8 2.8L13.8 11" />
      </svg>
    );
  }
  return (
    <svg {...common} aria-hidden="true">
      <circle cx="4" cy="4" r="1.7" />
      <circle cx="12" cy="5" r="1.7" />
      <circle cx="5" cy="12" r="1.7" />
      <circle cx="11.5" cy="11.5" r="1.7" />
      <path d="M5.5 4.8 10.3 5M4.8 5.6 5 10.3M10.8 6.6 10 9.9M6.6 12.3l3.3-.6" />
    </svg>
  );
}

function TechRow({ group }: { group: TechGroup }) {
  return (
    <div className={styles.techGroup}>
      <dt className={styles.techLabel}>
        <span className={styles.techIcon}>
          <TechIcon group={group.group} />
        </span>
        {group.group}
      </dt>
      <dd className={styles.chips}>
        {group.items.map((item) => (
          <span key={item} className={styles.chip}>
            {item}
          </span>
        ))}
      </dd>
    </div>
  );
}

export function About() {
  const facts = [
    { term: "Name", value: profile.name },
    { term: "Degree", value: profile.education.degree },
    { term: "University", value: profile.education.institution },
    { term: "Year", value: profile.education.year },
    { term: "Location", value: profile.location },
  ];
  const techGroups = profile.technologies ?? [];

  return (
    <section id="about" className={styles.section} aria-labelledby="about-title">
      <div className={`shell ${styles.grid}`}>
        <div className={styles.rail}>
          <h2 id="about-title" className={styles.title}>
            About
          </h2>
          <figure className={styles.photoWrap}>
            <img
              src="/images/nilupul-portrait.png"
              alt={profile.name}
              className={styles.photo}
              loading="lazy"
            />
          </figure>
          {hasCv() ? (
            <a className={`btn btn--secondary ${styles.cv}`} href={cvPath}>
              CV (PDF)
            </a>
          ) : null}
        </div>

        <div className={styles.body}>
          <p className={styles.statement}>{profile.introduction}</p>

          <dl className={styles.facts}>
            {facts.map((fact) => (
              <div key={fact.term} className={styles.fact}>
                <dt>{fact.term}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            <div className={styles.fact}>
              <dt>Email</dt>
              <dd>
                <a className={styles.link} href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
              </dd>
            </div>
          </dl>

          {techGroups.length > 0 ? (
            <dl className={styles.tech}>
              {techGroups.map((group) => (
                <TechRow key={group.group} group={group} />
              ))}
            </dl>
          ) : null}
        </div>
      </div>
    </section>
  );
}
