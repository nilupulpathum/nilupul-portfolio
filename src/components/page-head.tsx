import styles from "./page-head.module.css";

type Props = {
  title: string;
  note?: string;
};

export function PageHead({ title, note }: Props) {
  return (
    <section className={styles.head} aria-labelledby="page-title">
      <div className={`shell ${styles.inner}`}>
        <h1 id="page-title" className={styles.title}>
          {title}
        </h1>
        {note ? <p className={styles.note}>{note}</p> : null}
      </div>
    </section>
  );
}
