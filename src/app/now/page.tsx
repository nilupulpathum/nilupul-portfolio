import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import styles from "./page.module.css";

/**
 * DRAFT for owner correction (F-10): every line below is drawn from
 * visible evidence only — profile, this build, public GitHub. Correct
 * or cut before treating it as final.
 */
const entries = [
  {
    what: "Shipping this portfolio",
    why: "Terminal aesthetic, a glyph portrait printed from a photograph, and a talking avatar wired to a local RAG loop — all on nilupulpathum.dev.",
  },
  {
    what: "Local-first AI loops",
    why: "Speech-to-text, retrieval and answers running on my own machine, verified end to end, before anything is hosted.",
  },
  {
    what: "Second-year computer science",
    why: "BSc at the University of Colombo School of Computing, Colombo.",
  },
];

export const metadata: Metadata = {
  title: "Now",
  description: "What Nilupul Pathum is currently exploring.",
  alternates: { canonical: "/now" },
};

export default function NowPage() {
  return (
    <>
      <PageHead title="Now" note="What is being explored. Updated December 2026." />
      <div className="shell">
        <dl className={styles.entries}>
          {entries.map((entry) => (
            <div key={entry.what} className={styles.entry}>
              <dt>{entry.what}</dt>
              <dd>{entry.why}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
