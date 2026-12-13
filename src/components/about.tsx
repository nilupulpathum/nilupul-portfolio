import { hasCv, cvPath } from "@/lib/cv";
import { profile } from "@/lib/profile";
import styles from "./about.module.css";

export function About() {
  const facts = [
    { term: "Name", value: profile.name },
    { term: "Degree", value: profile.education.degree },
    { term: "University", value: profile.education.institution },
    { term: "Year", value: profile.education.year },
    { term: "Location", value: profile.location },
  ];

  return (
    <section id="about" className={styles.section} aria-labelledby="about-title">
      <div className={`shell ${styles.grid}`}>
        <div className={styles.rail}>
          <h2 id="about-title" className={styles.title}>
            About
          </h2>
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
        </div>
      </div>
    </section>
  );
}
