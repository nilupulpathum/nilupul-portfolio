import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { caseStudies, caseStudyBySlug } from "@/lib/case-studies";
import styles from "./page.module.css";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudyBySlug(slug);
  if (!study) return {};
  return {
    title: study.name,
    description: study.summary,
    alternates: { canonical: `/work/${study.slug}` },
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const study = caseStudyBySlug(slug);
  if (!study) notFound();

  return (
    <>
      <PageHead title={study.name} note={study.status} />
      <div className="shell">
        <article className={styles.study}>
          <p className={styles.summary}>{study.summary}</p>

          {study.sections.map((section) => (
            <section key={section.heading} className={styles.section}>
              <h2 className={styles.heading}>{section.heading}</h2>
              {section.paragraphs.map((paragraph, index) => (
                <p key={index} className={styles.paragraph}>
                  {paragraph}
                </p>
              ))}
            </section>
          ))}

          <dl className={styles.meta}>
            <div className={styles.metaRow}>
              <dt>Stack</dt>
              <dd>{study.stack}</dd>
            </div>
            {study.download ? (
              <div className={styles.metaRow}>
                <dt>Download</dt>
                <dd>
                  <a
                    className={styles.link}
                    href={study.download}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {study.download.replace(/^https?:\/\//, "")}
                  </a>
                </dd>
              </div>
            ) : null}
            {study.repository ? (
              <div className={styles.metaRow}>
                <dt>Repository</dt>
                <dd>
                  <a
                    className={styles.link}
                    href={study.repository}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {study.repository.replace("https://github.com/", "")}
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>

          <p className={styles.back}>
            <Link className={styles.link} href="/work">
              ← All work
            </Link>
          </p>
        </article>
      </div>
    </>
  );
}
