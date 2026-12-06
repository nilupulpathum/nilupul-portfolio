import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Journal",
  description: "Engineering notes from Nilupul Pathum.",
  alternates: { canonical: "/journal" },
};

export default function JournalPage() {
  return (
    <>
      <PageHead title="Journal" note="Notes on what I build and what I learn." />
      <div className="shell">
        <p className={styles.empty}>No entries yet.</p>
      </div>
    </>
  );
}
