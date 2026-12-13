import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { getJournalEntries, getJournalEntry } from "@/lib/journal";
import styles from "./page.module.css";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const entries = await getJournalEntries();
  return entries.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getJournalEntry(slug);
  if (!entry) return {};
  return {
    title: entry.title,
    description: entry.description,
    alternates: { canonical: `/journal/${entry.slug}` },
  };
}

export default async function JournalEntryPage({ params }: Props) {
  const { slug } = await params;
  const entry = await getJournalEntry(slug);
  if (!entry) notFound();

  return (
    <>
      <PageHead title={entry.title} note={entry.date} />
      <div className="shell">
        <article className={styles.entry}>
          {/* Body HTML comes from the safe subset renderer in src/lib/markdown.ts (escaped first). */}
          <div className={styles.body} dangerouslySetInnerHTML={{ __html: entry.bodyHtml }} />
          {entry.tags.length > 0 ? (
            <p className={styles.tags}>{entry.tags.join(" · ")}</p>
          ) : null}
          <p className={styles.back}>
            <Link className={styles.link} href="/journal">
              ← Journal
            </Link>
          </p>
        </article>
      </div>
    </>
  );
}
