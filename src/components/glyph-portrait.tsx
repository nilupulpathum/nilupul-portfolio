"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./glyph-portrait.module.css";

type Props = {
  speech: AnalyserNode | null;
  levels: readonly string[];
  cols: number;
  rows: number;
  /** Cell height as a multiple of its width. */
  ratio: number;
  /** The page's own text; lit cells step through it in reading order. */
  text: string;
  caption: string;
  className?: string;
};

type Cell = {
  x: number;
  y: number;
  /** Tone, 1..8, from the generator. */
  v: number;
  /** The character this cell carries once it settles. */
  ch: string;
  /** When this cell arrives, in ms from start. */
  at: number;
  /** Cursor heat, 0..1. */
  heat: number;
};

/**
 * Martian Mono advances about 0.645em, so a glyph set at 1.62 cell widths is a
 * touch wider than its cell. Neighbours touch and the grid reads as one woven
 * texture instead of a table of letters.
 */
const FONT_CELLS = 1.62;
/** What a cell flickers through while it arrives or while the cursor is on it. */
const NOISE = "!#$%&*+-./:;<=>?@[]^_{|}~0123456789abcdefghijklmnopqrstuvwxyz";
const ARRIVE_MS = 1100;
const ARRIVE_JITTER_MS = 420;
const SPARK_MS = 260;
/** The cursor lights an ellipse twice as wide as it is tall, in cells. */
const HEAT_RX = 7;
const HEAT_RY = 3.5;
const HEAT_DECAY = 0.9;
const HEAT_FLOOR = 0.04;
/** While speaking, the mouth area carries the same heat buzz as a hover (130 × 82 crop). */
const MOUTH_X = 65;
const MOUTH_Y = 40;
const MOUTH_RX = 10;
const MOUTH_RY = 3.5;

function charsetOf(text: string) {
  const chars = Array.from(text.replace(/\s+/g, ""));
  return chars.length ? chars : ["."];
}

/** The same picture as flat text, for the no-script and pre-resolve view. */
function stillOf(levels: readonly string[], charset: readonly string[]) {
  let k = 0;
  return levels
    .map((row) =>
      Array.from(row, (d) => (d === "0" ? " " : charset[k++ % charset.length])).join(""),
    )
    .join("\n");
}

export function GlyphPortrait({ speech, levels, cols, rows, ratio, text, caption, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  /** Speech energy 0..1 while the avatar talks; 0 when silent or idle. */
  const speechLevel = useRef(0);
  const redraw = useRef<() => void>(() => {});
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    if (!speech || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const samples = new Float32Array(speech.fftSize);
    let active = false;
    const timer = window.setInterval(() => {
      speech.getFloatTimeDomainData(samples);
      let energy = 0;
      for (const sample of samples) energy += sample * sample;
      const rms = Math.sqrt(energy / samples.length);
      speechLevel.current = speech.context.state === "running" ? Math.min(1, rms * 8) : 0;
      const nowActive = speechLevel.current > 0.02;
      if (nowActive || active) redraw.current();
      active = nowActive;
    }, 80);
    return () => {
      clearInterval(timer);
      speechLevel.current = 0;
      redraw.current();
    };
  }, [speech]);

  useEffect(() => {
    const element = canvasRef.current;
    if (!element) return;
    const context = element.getContext("2d");
    if (!context) return;

    const canvas: HTMLCanvasElement = element;
    const ctx: CanvasRenderingContext2D = context;

    // One cell per lit pixel, each carrying the next character of the text.
    const charset = charsetOf(text);
    const cells: Cell[] = [];
    const byCell = new Map<number, Cell>();
    let k = 0;
    levels.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const v = row.charCodeAt(x) - 48;
        if (!v) continue;
        const cell: Cell = { x, y, v, ch: charset[k++ % charset.length], at: 0, heat: 0 };
        cells.push(cell);
        byCell.set(y * cols + x, cell);
      }
    });

    const root = getComputedStyle(document.documentElement);
    const ramp = Array.from({ length: 8 }, (_, i) => root.getPropertyValue(`--glyph-${i}`).trim());
    const accent = root.getPropertyValue("--color-accent").trim() || "#c8f7a0";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cellW = 0;
    let cellH = 0;
    let offsetX = 0;
    let offsetY = 0;
    let fontPx = 0;
    let family = "monospace";
    let dpr = 1;
    let raf = 0;
    let started = 0;

    const noise = () => NOISE[(Math.random() * NOISE.length) | 0];

    function size() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      // The grid keeps its cell shape whatever the box does, and sits in the
      // bottom-right corner the way a plate sits in a block.
      cellW = Math.min(rect.width / cols, rect.height / (rows * ratio));
      cellH = cellW * ratio;
      fontPx = cellW * FONT_CELLS;
      offsetX = rect.width - cellW * cols;
      offsetY = rect.height - cellH * rows;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      family = getComputedStyle(canvas).fontFamily || "monospace";
    }

    // 1..6 grow from 62% to full; 7 and 8 hold full size and go bold.
    let lastLevel = -1;
    function useFont(level: number) {
      if (level === lastLevel) return;
      lastLevel = level;
      const scale = 0.62 + 0.38 * Math.min(1, level / 6);
      ctx.font = `${level > 6 ? 700 : 500} ${(fontPx * scale).toFixed(2)}px ${family}`;
    }

    function paintCell(cell: Cell, t: number) {
      const px = offsetX + cell.x * cellW + cellW / 2;
      const py = offsetY + cell.y * cellH + cellH / 2;

      if (t < cell.at) return;

      // Arrival: a spark of brighter glyph soup that settles into its own letter.
      if (t < cell.at + SPARK_MS) {
        useFont(8);
        ctx.fillStyle = ramp[Math.min(7, cell.v + 1)];
        ctx.fillText(noise(), px, py);
        return;
      }

      if (cell.heat > HEAT_FLOOR) {
        useFont(8);
        ctx.fillStyle = cell.heat > 0.5 ? accent : ramp[Math.min(7, cell.v + 2)];
        ctx.fillText(cell.heat > 0.25 ? noise() : cell.ch, px, py);
        cell.heat *= HEAT_DECAY;
        return;
      }

      if (cell.heat) cell.heat = 0;
      useFont(cell.v);
      ctx.fillStyle = ramp[cell.v - 1] || accent;
      ctx.fillText(cell.ch, px, py);
    }

    function draw(now: number) {
      raf = 0;
      const t = now - started;

      // Speaking re-heats the mouth ellipse every frame, the same buzz a hover
      // leaves behind; it decays on its own once the voice stops.
      const level = speechLevel.current;
      if (level > 0.02) {
        const gain = 0.3 + 0.7 * level;
        const fy0 = Math.max(0, Math.floor(MOUTH_Y - MOUTH_RY));
        const fy1 = Math.min(rows - 1, Math.ceil(MOUTH_Y + MOUTH_RY));
        const fx0 = Math.max(0, Math.floor(MOUTH_X - MOUTH_RX));
        const fx1 = Math.min(cols - 1, Math.ceil(MOUTH_X + MOUTH_RX));
        for (let y = fy0; y <= fy1; y++) {
          for (let x = fx0; x <= fx1; x++) {
            const cell = byCell.get(y * cols + x);
            if (!cell) continue;
            const d = Math.hypot((x - MOUTH_X) / MOUTH_RX, (y - MOUTH_Y) / MOUTH_RY);
            if (d < 1) {
              const heat = (1 - d) * gain;
              if (heat > cell.heat) cell.heat = heat;
            }
          }
        }
      }

      // Anything still arriving, sparking, carrying heat, or speaking needs another frame.
      let busy = level > 0.02;
      if (!busy) {
        for (const cell of cells) {
          if (t < cell.at + SPARK_MS || cell.heat > 0) {
            busy = true;
            break;
          }
        }
      }

      // The whole picture is repainted every frame, the way a plate is re-inked:
      // glyphs are wider than their cells, so patching a region leaves seams and
      // stale pixels where a glyph bled over the edge. This frame paints even
      // when nothing is left to animate, so the last spark or flare is always
      // replaced by the settled portrait.
      ctx.clearRect(0, 0, canvas.width / dpr + 1, canvas.height / dpr + 1);
      lastLevel = -1;
      for (const cell of cells) paintCell(cell, t);

      if (busy) raf = requestAnimationFrame(draw);
    }

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    redraw.current = kick;

    const onPointerMove = (event: PointerEvent) => {
      if (reduce || !cellW) return;
      const rect = canvas.getBoundingClientRect();
      const gx = (event.clientX - rect.left - offsetX) / cellW;
      const gy = (event.clientY - rect.top - offsetY) / cellH;

      const fy0 = Math.max(0, Math.floor(gy - HEAT_RY));
      const fy1 = Math.min(rows - 1, Math.ceil(gy + HEAT_RY));
      const fx0 = Math.max(0, Math.floor(gx - HEAT_RX));
      const fx1 = Math.min(cols - 1, Math.ceil(gx + HEAT_RX));

      let hit = false;
      for (let y = fy0; y <= fy1; y++) {
        for (let x = fx0; x <= fx1; x++) {
          const cell = byCell.get(y * cols + x);
          if (!cell) continue;
          const d = Math.hypot((x - gx) / HEAT_RX, (y - gy) / HEAT_RY);
          if (d >= 1) continue;
          const heat = 1 - d;
          if (heat > cell.heat) cell.heat = heat;
          hit = true;
        }
      }

      if (hit) kick();
    };

    let resizeRaf = 0;
    const observer = new ResizeObserver(() => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        size();
        kick();
      });
    });

    const start = () => {
      // Hide the flat <pre> now; from here the canvas is the picture.
      setDrawn(true);
      size();
      cells.forEach((cell) => {
        cell.at = reduce
          ? -1e6
          : cell.y * (ARRIVE_MS / rows) + Math.random() * ARRIVE_JITTER_MS;
      });
      started = performance.now();
      if (!reduce) canvas.addEventListener("pointermove", onPointerMove);
      observer.observe(canvas);
      kick();
    };

    let cancelled = false;
    if (document.fonts?.status === "loaded") {
      start();
    } else {
      document.fonts?.ready.then(() => {
        if (!cancelled) start();
      });
    }

    return () => {
      cancelled = true;
      redraw.current = () => {};
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      observer.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
    };
  }, [levels, cols, rows, ratio, text]);

  return (
    <figure
      className={`${styles.art} ${className ?? ""}`}
      data-drawn={drawn ? "true" : "false"}
      style={{ aspectRatio: `${cols} / ${(rows * ratio).toFixed(2)}` }}
    >
      <pre className={styles.fallback} aria-hidden="true">
        {stillOf(levels, charsetOf(text))}
      </pre>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      <figcaption className="visually-hidden">{caption}</figcaption>
    </figure>
  );
}
