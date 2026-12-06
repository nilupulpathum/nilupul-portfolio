import { ProjectIndex } from "@/components/project-index";
import styles from "./work-section.module.css";

export function WorkSection() {
  return (
    <section className={styles.section} aria-labelledby="work-title">
      <div className={`shell ${styles.inner}`}>
        <div className={styles.head}>
          <h2 id="work-title" className={styles.title}>
            Work
          </h2>
          <p className={styles.note}>Case studies pending.</p>
        </div>
        <ProjectIndex />
      </div>
    </section>
  );
}
