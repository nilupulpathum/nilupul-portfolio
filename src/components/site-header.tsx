import Link from "next/link";
import { profile } from "@/lib/profile";
import styles from "./site-header.module.css";

const nav = [
  { href: "/work", label: "Work" },
  { href: "/journal", label: "Journal" },
  { href: "/terminal", label: "Terminal" },
  { href: "/#about", label: "About" },
];

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={`shell ${styles.inner}`}>
        <Link href="/" className={styles.mark}>
          {profile.name}
        </Link>

        <nav aria-label="Primary" className={styles.nav}>
          <ul className={styles.list}>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={styles.link}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={`mailto:${profile.email}`} className={`btn btn--secondary ${styles.contact}`}>
                Contact
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
