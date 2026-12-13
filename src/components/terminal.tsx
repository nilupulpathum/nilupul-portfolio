"use client";

import { useEffect, useRef, useState } from "react";
import { profile, heroSentence } from "@/lib/profile";
import { projects } from "@/lib/projects";
import { caseStudyBySlug } from "@/lib/case-studies";
import styles from "./terminal.module.css";

const BACKEND_HTTP =
  process.env.NEXT_PUBLIC_AVATAR_BACKEND ?? "http://127.0.0.1:8100";

type Line = { kind: "in" | "out" | "err"; text: string };

const HELP = [
  "about — who Nilupul is",
  "work — the five projects",
  "project <name> — one project, with its case study",
  "github — public GitHub presence",
  "journal — engineering notes",
  "now — what is being explored",
  "contact — how to reach him",
  "cv — curriculum vitae",
  "ask <question> — ask the avatar (needs the local backend)",
  "clear — empty this log",
];

function matchProject(arg: string) {
  const needle = arg.toLowerCase().replace(/[^a-z0-9]/g, "");
  return projects.find(
    (p) =>
      p.slug.replace(/[^a-z0-9]/g, "") === needle ||
      p.name.toLowerCase().replace(/[^a-z0-9]/g, "") === needle,
  );
}

async function run(raw: string): Promise<Line[]> {
  const [verb, ...rest] = raw.trim().split(/\s+/);
  const arg = rest.join(" ").trim();
  const cmd = (verb ?? "").toLowerCase();

  switch (cmd) {
    case "":
      return [];
    case "help":
      return HELP.map((text) => ({ kind: "out" as const, text }));
    case "about":
      return [
        { kind: "out", text: profile.introduction },
        { kind: "out", text: heroSentence },
      ];
    case "work":
      return [
        ...projects.map((p, i) => ({
          kind: "out" as const,
          text: `0${i + 1}  ${p.name}`,
        })),
        { kind: "out", text: "Type: project <name> — or open /work/<slug>." },
      ];
    case "project": {
      if (!arg) return [{ kind: "err", text: "usage: project <name>" }];
      const found = matchProject(arg);
      if (!found)
        return [
          {
            kind: "err",
            text: `no project "${arg}" — type: work`,
          },
        ];
      const study = caseStudyBySlug(found.slug);
      return [
        { kind: "out", text: found.name },
        ...(study ? [{ kind: "out" as const, text: study.summary }] : []),
        { kind: "out", text: `Case study: /work/${found.slug}` },
      ];
    }
    case "github":
      return [
        { kind: "out", text: "github.com/nilupulpathum — live figures on /#github." },
      ];
    case "journal":
      return [{ kind: "out", text: "Engineering notes live at /journal." }];
    case "now":
      return [{ kind: "out", text: "See /now." }];
    case "contact":
      return [
        { kind: "out", text: profile.email },
        { kind: "out", text: `mailto:${profile.email}` },
      ];
    case "cv":
      return [{ kind: "out", text: "/cv/nilupul-pathum.pdf" }];
    case "clear":
      return [{ kind: "out", text: "__clear__" }];
    case "ask": {
      if (!arg) return [{ kind: "err", text: "usage: ask <question>" }];
      try {
        const res = await fetch(`${BACKEND_HTTP}/api/answer`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: arg }),
        });
        const body = (await res.json()) as { answer?: string; error?: string };
        if (body.answer) return [{ kind: "out", text: body.answer }];
        return [{ kind: "err", text: `loop error: ${body.error ?? res.status}` }];
      } catch {
        return [
          {
            kind: "err",
            text: "Backend offline — start backend/server.py to ask the avatar.",
          },
        ];
      }
    }
    default:
      return [{ kind: "err", text: `unknown command "${cmd}" — type: help` }];
  }
}

export function Terminal() {
  const [lines, setLines] = useState<Line[]>([
    { kind: "out", text: "nilupul.dev command interface — type: help" },
  ]);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [lines]);

  async function submit(raw: string) {
    const clean = raw.trim();
    if (!clean) return;
    const out = await run(clean);
    setLines((prev) =>
      out.some((line) => line.text === "__clear__")
        ? [{ kind: "out", text: "nilupul.dev command interface — type: help" }]
        : [...prev, { kind: "in", text: `› ${clean}` }, ...out],
    );
  }

  return (
    <div className={styles.term}>
      <div ref={logRef} className={styles.log} role="log" aria-live="polite" aria-label="Terminal output">
        {lines.map((line, index) => (
          <p key={index} className={line.kind === "in" ? styles.echo : line.kind === "err" ? styles.err : styles.line}>
            {line.text}
          </p>
        ))}
      </div>
      <form
        className={styles.entry}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const text = String(data.get("cmd") ?? "");
          event.currentTarget.reset();
          void submit(text);
        }}
      >
        <label className="visually-hidden" htmlFor="terminal-input">
          Command
        </label>
        <span className={styles.prompt} aria-hidden="true">
          ›
        </span>
        <input
          id="terminal-input"
          name="cmd"
          className={styles.input}
          type="text"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="type: help"
        />
      </form>
    </div>
  );
}
