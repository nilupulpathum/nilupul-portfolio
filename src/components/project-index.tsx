import Link from "next/link";
import { projects } from "@/lib/projects";
import styles from "./project-index.module.css";

export function ProjectIndex() {
  return (
    <ol className={styles.rows}>
      {projects.map((project, index) => (
        <li key={project.slug} id={project.slug} className={styles.row}>
          <span className={styles.num}>{String(index + 1).padStart(2, "0")}</span>
          <Link href={`/work/${project.slug}`} className={`${styles.name} ${styles.link}`}>
            {project.name}
          </Link>
        </li>
      ))}
    </ol>
  );
}
