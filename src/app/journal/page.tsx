import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { getJournalEntries } from "@/lib/journal";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Journal",
  description: "Engineering notes from Nilupul Pathum.",
  alternates: { canonical: "/journal" },
};

export default async function JournalPage() {
  let entries;
  try {
    entries = getJournalEntries();
  } catch (error) {
    console.error("DIAG journal index failed", error);
    return (
      <>
        <PageHead title="Journal" note="Notes on what I build and what I learn." />
        <div className="shell">
          <pre>{`DIAG: ${error instanceof Error ? `${error.message}\n${error.stack}` : String(error)}`}</pre>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHead title="Journal" note="Notes on what I build and what I learn." />
      <div className="shell">
        {entries.length === 0 ? (
          <p className={styles.empty}>No entries yet.</p>
        ) : (
          <ol className={styles.list}>
            {entries.map((entry) => (
              <li key={entry.slug} className={styles.entry}>
                <p className={styles.date}>{entry.date}</p>
                <h2 className={styles.heading}>
                  <Link className={styles.link} href={`/journal/${entry.slug}`}>
                    {entry.title}
                  </Link>
                </h2>
                <p className={styles.description}>{entry.description}</p>
                {entry.tags.length > 0 ? (
                  <p className={styles.tags}>{entry.tags.join(" · ")}</p>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}
