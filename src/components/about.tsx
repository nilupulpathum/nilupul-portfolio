import { hasCv, cvPath } from "@/lib/cv";
import { profile } from "@/lib/profile";
import styles from "./about.module.css";

export function About() {
  return (
    <section id="about" className={styles.section} aria-labelledby="about-title">
      <div className={`shell ${styles.grid}`}>
        <h2 id="about-title" className={styles.title}>
          About
        </h2>
        <div className={styles.body}>
          <p className={styles.statement}>{profile.introduction}</p>
          {hasCv() ? (
            <p className={styles.cv}>
              <a href={cvPath}>CV (PDF)</a>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
