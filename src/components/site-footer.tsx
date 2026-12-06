import { profile } from "@/lib/profile";
import styles from "./site-footer.module.css";

const links = [
  { href: profile.github, label: "GitHub" },
  { href: profile.linkedin, label: "LinkedIn" },
  { href: "/terminal", label: "Terminal" },
  { href: "/now", label: "Now" },
  { href: `mailto:${profile.email}`, label: profile.email },
];

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`shell ${styles.inner}`}>
        <p className={styles.note}>
          {profile.name} · {profile.location}
        </p>
        <ul className={styles.list}>
          {links.map((link) =>
            link.href.startsWith("/") ? (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ) : (
              <li key={link.href}>
                <a href={link.href} rel="me noopener" target="_blank">
                  {link.label}
                </a>
              </li>
            ),
          )}
        </ul>
      </div>
    </footer>
  );
}
