"use client";

import { useEffect, useRef, useState } from "react";
import { capture, converse, pcm16 } from "@/lib/avatar-audio";
import { caseStudyBySlug } from "@/lib/case-studies";
import { disclosure } from "@/lib/profile";
import styles from "./avatar-panel.module.css";

const statuses = {
  idle: "Tap to talk, or type below.",
  requesting: "Waiting for microphone access…",
  listening: "Listening — tap to stop, quiet ends the turn.",
  thinking: "Thinking…",
  loading: "Preparing speech…",
  speaking: "Speaking…",
  paused: "Speech paused.",
};

/**
 * Visitor-facing source labels. Backend chunk IDs (file names) are
 * internal identifiers and never shown; the manifest row is hidden.
 */
function sourceLabels(sources: string[]): string[] {
  const labels: string[] = [];
  for (const source of sources) {
    let label: string | null = null;
    if (source.startsWith("case-studies.ts:")) {
      const study = caseStudyBySlug(source.slice("case-studies.ts:".length));
      label = study ? `${study.name} case study` : "Case study";
    } else if (source === "site-profile.json") {
      label = "Site profile";
    } else if (source === "nilupul-pathum.pdf") {
      label = "CV (PDF)";
    } else if (source.startsWith("github.com/")) {
      label = `GitHub — ${source.split("/").pop()} repository`;
    } else if (source.startsWith("journal/")) {
      const slug = source.slice("journal/".length).replace(/\.md$/, "").replace(/-/g, " ");
      label = slug ? `Journal — ${slug.charAt(0).toUpperCase()}${slug.slice(1)}` : "Journal entry";
    } else if (source === "manifest") {
      label = null;
    }
    if (label && !labels.includes(label)) labels.push(label);
  }
  return labels;
}

type Session = {
  controller: AbortController;
  context: AudioContext | null;
  stopRecording?: () => void;
  timer?: number;
};

export function AvatarPanel({ onPlayback }: { onPlayback: (node: AnalyserNode | null) => void }) {
  const [phase, setPhase] = useState<keyof typeof statuses>("idle");
  const [continuous, setContinuous] = useState(false);
  const [speechOn, setSpeechOn] = useState(true);
  const speechOnRef = useRef(true);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const active = useRef<Session | null>(null);
  const hold = useRef<number | null>(null);

  function dispose() {
    const session = active.current;
    if (!session) return;
    active.current = null;
    clearTimeout(session.timer);
    session.controller.abort();
    void session.context?.close().catch(() => undefined);
  }

  useEffect(() => {
    function onHide() {
      if (document.hidden && active.current && (continuous || active.current.stopRecording)) stop();
    }
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [continuous]);

  useEffect(() => dispose, []);

  function stop(message: string | null = null) {
    dispose();
    onPlayback(null);
    setError(message);
    setPhase("idle");
    setContinuous(false);
  }

  async function start(text?: string, handsFree = false) {
    if (active.current) return;
    const session: Session = { controller: new AbortController(), context: null };
    active.current = session;
    const { signal } = session.controller;
    setContinuous(handsFree);
    setError(null);
    setPhase(text ? "thinking" : "requesting");
    let stream: MediaStream | undefined;
    try {
      try {
        const audio = new AudioContext();
        session.context = audio;
        await audio.resume();
      } catch {
        if (!text) throw new Error("Audio unavailable. Type your question below.");
        void session.context?.close().catch(() => undefined);
        session.context = null;
      }
      const context = session.context;
      do {
        signal.throwIfAborted();
        let input: string | ArrayBuffer;
        if (text) {
          input = text;
        } else {
          if (!context) throw new Error("Audio unavailable. Type your question below.");
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
            });
          } catch {
            throw new Error("Microphone unavailable. Type your question below.");
          }
          signal.throwIfAborted();
          if (document.hidden) {
            stop();
            return;
          }
          setPhase("listening");
          const recording = capture(context, stream, signal, () => clearTimeout(session.timer));
          session.stopRecording = recording.stop;
          const blob = await recording.result;
          session.stopRecording = undefined;
          clearTimeout(session.timer);
          signal.throwIfAborted();
          if (!blob) {
            stop();
            return;
          }
          setPhase("thinking");
          input = await pcm16(context, blob);
          signal.throwIfAborted();
        }
        setPhase("thinking");
        setQuestion(typeof input === "string" ? input : "");
        setAnswer("");
        setSources([]);
        await converse(input, {
          signal,
          context,
          speak: speechOnRef.current,
          onQuestion: setQuestion,
          onAnswer: (reply, references) => {
            setAnswer(reply);
            setSources(references);
            if (speechOnRef.current) setPhase("loading");
          },
          onPlayback: (node) => {
            onPlayback(node);
            setPhase("speaking");
          },
        });
        signal.throwIfAborted();
        onPlayback(null);
        if (!handsFree) break;
        // Playback, including any pause, has ended. Only now start the silent timeout.
        session.timer = window.setTimeout(() => stop(), 30000);
      } while (handsFree);
      stop(context ? null : "Audio unavailable. Read the captions below.");
    } catch (failure) {
      if (signal.aborted) return;
      stop(failure instanceof Error && !(failure instanceof DOMException)
        ? failure.message
        : "Microphone unavailable. Type your question below.");
    } finally {
      stream?.getTracks().forEach((track) => track.stop());
    }
  }

  function toggleSpeech() {
    const next = !speechOnRef.current;
    speechOnRef.current = next;
    setSpeechOn(next);
  }

  async function togglePause() {
    const session = active.current;
    if (!session?.context) return;
    const pause = phase === "speaking";
    try {
      if (pause) await session.context.suspend();
      else await session.context.resume();
      if (active.current === session) setPhase(pause ? "paused" : "speaking");
    } catch {
      if (active.current === session) stop("Playback unavailable. Read the captions below.");
    }
  }

  const playing = phase === "speaking" || phase === "paused";
  const busy = phase !== "idle" && phase !== "listening";

  return (
    <div className={styles.panel} onKeyDown={(event) => {
      if (event.key === "Escape") {
        stop();
        return;
      }
      if (event.key === " ") {
        const tag = (event.target as HTMLElement | null)?.tagName;
        if (tag && ["INPUT", "TEXTAREA", "BUTTON", "A", "SUMMARY"].includes(tag)) return;
        event.preventDefault();
        if (active.current?.stopRecording) active.current.stopRecording();
        else if (!active.current) void start();
      }
    }}>
      <p className={styles.status} role="status" aria-live="polite">
        {error ?? statuses[phase]}
      </p>
      <div className={styles.controls}>
        <button
          type="button"
          className={`btn ${phase === "listening" ? "btn--primary" : "btn--secondary"} ${styles.talk}`}
          onPointerDown={(event) => {
            hold.current = null;
            if (event.button !== 0 || active.current) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            hold.current = performance.now();
            void start();
          }}
          onPointerUp={() => {
            if (hold.current !== null && performance.now() - hold.current >= 400) {
              if (active.current?.stopRecording) active.current.stopRecording();
              else if (phase === "requesting") stop();
            }
          }}
          onPointerCancel={() => {
            hold.current = null;
            stop();
          }}
          onClick={(event) => {
            if (event.detail === 0 || hold.current === null) {
              if (active.current?.stopRecording) active.current.stopRecording();
              else void start();
            }
            hold.current = null;
          }}
          disabled={busy && phase !== "requesting"}
          aria-pressed={phase === "listening"}
        >
          {phase === "listening" ? "Finish question" : "Tap to talk"}
        </button>
        <button
          type="button"
          className={`btn btn--secondary ${styles.mode}`}
          onClick={() => continuous ? stop() : void start(undefined, true)}
          disabled={phase !== "idle" && !continuous}
          aria-pressed={continuous}
        >
          {continuous ? "End continuous" : "Start continuous"}
        </button>
        <button
          type="button"
          className={`btn btn--secondary ${styles.mode}`}
          onClick={toggleSpeech}
          aria-pressed={speechOn}
          title={speechOn ? "Avatar replies will be spoken aloud" : "Avatar replies stay text-only"}
        >
          {speechOn ? "Voice on" : "Voice off"}
        </button>
        {playing && (
          <button type="button" className={`btn btn--secondary ${styles.mode}`} onClick={togglePause}>
            {phase === "paused" ? "Resume" : "Pause"}
          </button>
        )}
        {busy && (
          <button type="button" className={`btn btn--secondary ${styles.mode}`} onClick={() => stop()}>
            Stop
          </button>
        )}
      </div>
      {(question || answer) && (
        <div className={styles.captions} aria-live="polite">
          {question ? (
            <p className={styles.heard}>
              <span className={styles.who}>You</span> {question}
            </p>
          ) : null}
          {answer ? (
            <p className={styles.said}>
              <span className={styles.who}>Nilupul</span> {answer}
            </p>
          ) : null}
          {sourceLabels(sources).length > 0 && (
            <details className={styles.sources}>
              <summary>View sources</summary>
              <ul>
                {sourceLabels(sources).map((label) => (
                  <li key={label}>{label}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
      <form
        className={styles.fallback}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const text = String(data.get("text") ?? "");
          event.currentTarget.reset();
          if (text.trim()) void start(text.trim());
        }}
      >
        <label className="visually-hidden" htmlFor="avatar-text">
          Ask in text instead
        </label>
        <input
          id="avatar-text"
          name="text"
          className={styles.input}
          type="text"
          placeholder="Or type your question…"
          autoComplete="off"
          disabled={phase !== "idle"}
        />
        <button type="submit" className="btn btn--secondary" disabled={phase !== "idle"}>
          Ask
        </button>
      </form>
      <p className={styles.disclosure}>{disclosure}</p>
    </div>
  );
}
