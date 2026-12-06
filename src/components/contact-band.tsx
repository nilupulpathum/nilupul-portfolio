import Link from "next/link";
import { profile } from "@/lib/profile";
import styles from "./contact-band.module.css";

const [local, domain] = profile.email.split("@");

export function ContactBand() {
  return (
    <section className={styles.section} aria-labelledby="contact-title">
      <div className={`shell ${styles.inner}`}>
        <h2 id="contact-title" className={styles.title}>
          Contact
        </h2>
        <p className={styles.mail}>
          {local}@<wbr />
          {domain}
        </p>
        <div>
          <a className="btn btn--primary" href={`mailto:${profile.email}`}>
            Write to me
          </a>
        </div>
        <ul className={styles.links}>
          <li>
            <a href={profile.github} rel="me noopener" target="_blank">
              GitHub
            </a>
          </li>
          <li>
            <a href={profile.linkedin} rel="me noopener" target="_blank">
              LinkedIn
            </a>
          </li>
          <li>
            <Link href="/work">Work</Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
