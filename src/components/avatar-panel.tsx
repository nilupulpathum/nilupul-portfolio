"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { disclosure } from "@/lib/profile";
import styles from "./avatar-panel.module.css";

type Phase = "idle" | "listening" | "thinking" | "speaking";
type Frame = { type: string; text?: string; sources?: string[]; error?: string };

const BACKEND_HTTP =
  process.env.NEXT_PUBLIC_AVATAR_BACKEND ?? "http://127.0.0.1:8100";
const BACKEND_WS = BACKEND_HTTP.replace(/^http/, "ws");

const SILENCE_RMS = 0.02;
const SILENCE_TICKS = 10;
const CONTINUOUS_MS = 30000;

type Capture = {
  stream: MediaStream;
  ctx: AudioContext;
  analyser: AnalyserNode;
  rec: MediaRecorder;
  chunks: Blob[];
  timer: number;
  quiet: number;
  done: boolean;
};

export function AvatarPanel() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [continuous, setContinuous] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const pendingRef = useRef<Promise<WebSocket> | null>(null);
  const captureRef = useRef<Capture | null>(null);
  const continuousTimer = useRef<number | null>(null);

  const disarm = useCallback(() => {
    if (continuousTimer.current !== null) {
      window.clearTimeout(continuousTimer.current);
      continuousTimer.current = null;
    }
  }, []);

  const arm = useCallback(() => {
    disarm();
    continuousTimer.current = window.setTimeout(() => {
      // The 30s continuous window ends silently: no countdown, no notice.
      setContinuous(false);
      continuousTimer.current = null;
    }, CONTINUOUS_MS);
  }, [disarm]);

  useEffect(() => () => {
    disarm();
    socketRef.current?.close();
    const cap = captureRef.current;
    if (cap && !cap.done) {
      cap.done = true;
      window.clearInterval(cap.timer);
      cap.rec.stream.getTracks().forEach((track) => track.stop());
      void cap.ctx.close().catch(() => undefined);
    }
  }, [disarm]);

  const connect = useCallback((): Promise<WebSocket> => {
    const live = socketRef.current;
    if (live && live.readyState === WebSocket.OPEN) return Promise.resolve(live);
    if (pendingRef.current) return pendingRef.current;
    const attempt = new Promise<WebSocket>((resolve, reject) => {
      let socket: WebSocket;
      try {
        socket = new WebSocket(`${BACKEND_WS}/talk`);
      } catch {
        reject(new Error("offline"));
        return;
      }
      const fail = () => reject(new Error("offline"));
      socket.addEventListener("error", fail, { once: true });
      socket.addEventListener(
        "open",
        () => {
          socket.removeEventListener("error", fail);
          socketRef.current = socket;
          socket.addEventListener("message", (event) => {
            let frame: Frame;
            try {
              frame = JSON.parse(String(event.data)) as Frame;
            } catch {
              return;
            }
            if (frame.type === "transcript" && frame.text) {
              setQuestion(frame.text);
              setPhase("thinking");
              socket.send(JSON.stringify({ type: "text", text: frame.text }));
            } else if (frame.type === "answer" && typeof frame.text === "string") {
              setAnswer(frame.text);
              setSources(frame.sources ?? []);
              setPhase("speaking");
              setContinuous((on) => {
                if (on) arm();
                return on;
              });
            } else if (frame.type === "error") {
              setError(frame.error ?? "the loop returned an error");
              setPhase("idle");
            }
          });
          socket.addEventListener("close", () => {
            if (socketRef.current === socket) socketRef.current = null;
          });
          resolve(socket);
        },
        { once: true },
      );
    });
    pendingRef.current = attempt;
    attempt.then(
      () => {
        pendingRef.current = null;
      },
      () => {
        pendingRef.current = null;
      },
    );
    return attempt;
  }, [arm]);

  const sendText = useCallback(
    async (text: string) => {
      const clean = text.trim();
      if (!clean || phase === "thinking" || phase === "speaking") return;
      setError(null);
      setQuestion(clean);
      setAnswer("");
      setSources([]);
      setPhase("thinking");
      disarm();
      try {
        const socket = await connect();
        socket.send(JSON.stringify({ type: "text", text: clean }));
      } catch {
        setError("Loop offline — start backend/server.py on :8100, then retry.");
        setPhase("idle");
      }
    },
    [connect, disarm, phase],
  );

  const finishCapture = useCallback(
    async (cap: Capture) => {
      if (cap.done) return;
      cap.done = true;
      window.clearInterval(cap.timer);
      const { stream, ctx } = cap;
      const stopped = new Promise<Blob>((resolve) => {
        cap.rec.addEventListener("stop", () => resolve(new Blob(cap.chunks)), { once: true });
      });
      cap.rec.stop();
      const blob = await stopped;
      stream.getTracks().forEach((track) => track.stop());
      await ctx.close().catch(() => undefined);
      captureRef.current = null;
      if (!blob.size) {
        setPhase("idle");
        return;
      }
      setError(null);
      const decodeCtx = new AudioContext();
      try {
        const socket = await connect();
        const raw = await blob.arrayBuffer();
        const decoded = await decodeCtx.decodeAudioData(raw);
        const channel = decoded.getChannelData(0);
        const offline = new OfflineAudioContext(
          1,
          Math.max(1, Math.floor((channel.length * 16000) / decoded.sampleRate)),
          16000,
        );
        const source = offline.createBufferSource();
        source.buffer = decoded;
        source.connect(offline.destination);
        source.start();
        const rendered = await offline.startRendering();
        const samples = rendered.getChannelData(0);
        const pcm = new Int16Array(samples.length);
        for (let i = 0; i < samples.length; i++) {
          const clamped = Math.max(-1, Math.min(1, samples[i]));
          pcm[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
        }
        setPhase("thinking");
        socket.send(pcm.buffer as ArrayBuffer);
      } catch {
        setError("Could not process that recording — try the text fallback.");
        setPhase("idle");
      } finally {
        await decodeCtx.close().catch(() => undefined);
      }
    },
    [connect],
  );

  const stopTalking = useCallback(() => {
    const cap = captureRef.current;
    if (cap) void finishCapture(cap);
  }, [finishCapture]);

  const startTalking = useCallback(async () => {
    setError(null);
    setAnswer("");
    setSources([]);
    disarm();
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
      });
    } catch {
      setError("Microphone unavailable — the text fallback below always works.");
      return;
    }
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const rec = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    rec.addEventListener("dataavailable", (event) => {
      if (event.data.size) chunks.push(event.data);
    });
    const cap: Capture = { stream, ctx, analyser, rec, chunks, timer: 0, quiet: 0, done: false };
    captureRef.current = cap;
    const data = new Uint8Array(analyser.fftSize);
    cap.timer = window.setInterval(() => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const centred = (data[i] - 128) / 128;
        sum += centred * centred;
      }
      const rms = Math.sqrt(sum / data.length);
      // Interim energy VAD: 1.2s of trailing quiet ends the turn.
      // Mic audio is held in memory, sent once, never stored.
      if (rms < SILENCE_RMS) {
        cap.quiet += 1;
        if (cap.quiet >= SILENCE_TICKS) void finishCapture(cap);
      } else {
        cap.quiet = 0;
      }
    }, 120);
    rec.start(250);
    setPhase("listening");
  }, [disarm, finishCapture]);

  const toggleTalk = useCallback(() => {
    if (phase === "listening") stopTalking();
    else if (phase === "idle") void startTalking();
  }, [phase, startTalking, stopTalking]);

  const stopSpeaking = useCallback(() => {
    disarm();
    setPhase("idle");
  }, [disarm]);

  const onPanelKey = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (phase === "listening") stopTalking();
        else if (phase === "speaking") stopSpeaking();
      }
    },
    [phase, stopSpeaking, stopTalking],
  );

  const busy = phase === "thinking" || phase === "speaking";
  const status =
    phase === "listening"
      ? "Listening — tap to stop, quiet ends the turn."
      : phase === "thinking"
        ? "Thinking…"
        : phase === "speaking"
          ? "Nilupul's answer — mic locked while he speaks."
          : continuous
            ? "Continuous mode — speak any time in the next 30 seconds."
            : "Tap to talk, or type below.";

  return (
    <div className={styles.panel} onKeyDown={onPanelKey}>
      <p className={styles.status} role="status" aria-live="polite">
        {error ?? status}
      </p>
      <div className={styles.controls}>
        <button
          type="button"
          className={`btn ${phase === "listening" ? "btn--primary" : "btn--secondary"} ${styles.talk}`}
          onClick={toggleTalk}
          disabled={busy}
          aria-pressed={phase === "listening"}
        >
          {phase === "listening" ? "Stop" : "Tap to talk"}
        </button>
        <button
          type="button"
          className={`btn btn--secondary ${styles.mode}`}
          onClick={() => {
            disarm();
            setContinuous((on) => !on);
          }}
          disabled={busy}
          aria-pressed={continuous}
        >
          {continuous ? "Continuous on" : "Continuous off"}
        </button>
        {phase === "speaking" ? (
          <button type="button" className={`btn btn--secondary ${styles.mode}`} onClick={stopSpeaking}>
            Stop
          </button>
        ) : null}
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
          {sources.length > 0 && (
            <details className={styles.sources}>
              <summary>View sources</summary>
              <ul>
                {sources.map((source) => (
                  <li key={source}>{source}</li>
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
          void sendText(text);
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
          disabled={busy || phase === "listening"}
        />
        <button type="submit" className="btn btn--secondary" disabled={busy || phase === "listening"}>
          Ask
        </button>
      </form>
      <p className={styles.voice}>
        Voice output arrives with the owner&apos;s samples — captions carry every reply until then.
      </p>
      <p className={styles.disclosure}>{disclosure}</p>
    </div>
  );
}
