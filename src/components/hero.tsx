"use client";

import { useState } from "react";
import Link from "next/link";
import { AvatarPanel } from "@/components/avatar-panel";
import { GlyphPortrait } from "@/components/glyph-portrait";
import { glyphCols, glyphLevels, glyphRatio, glyphRows } from "@/data/glyph-portrait";
import { heroSentence, profile } from "@/lib/profile";
import styles from "./hero.module.css";

export function Hero() {
  const [speech, setSpeech] = useState<AnalyserNode | null>(null);
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={`shell ${styles.grid}`}>
        <div className={styles.copy}>
          <h1 id="hero-title" className={styles.title}>
            {profile.headline}
          </h1>
          <p className={styles.line}>{heroSentence}</p>
          <div className={styles.actions}>
            <Link href="/work" className="btn btn--primary">
              See the work
            </Link>
            <a
              href={profile.github}
              className="btn btn--secondary"
              rel="me noopener"
              target="_blank"
            >
              GitHub
            </a>
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>Study</dt>
              <dd>BSc Computer Science, UCSC</dd>
            </div>
            <div>
              <dt>Now</dt>
              <dd>Second year undergraduate</dd>
            </div>
          </dl>
        </div>

        <div className={styles.visual}>
          <GlyphPortrait
            speech={speech}
            className={styles.portrait}
            levels={glyphLevels}
            cols={glyphCols}
            rows={glyphRows}
            ratio={glyphRatio}
            text={profile.introduction}
            caption="Glyph portrait of Nilupul, printed from his own photograph."
          />
          <AvatarPanel onPlayback={setSpeech} />
        </div>
      </div>
    </section>
  );
}
