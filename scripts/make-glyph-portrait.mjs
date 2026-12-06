import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";

/**
 * Renders the owner's portrait as a grid of brightness levels (0 blank, 1-8 lit).
 *
 *   node scripts/make-glyph-portrait.mjs            # writes src/data/glyph-portrait.ts
 *   node scripts/make-glyph-portrait.mjs --preview  # prints the grid, writes nothing
 *
 * Flags:
 *   --src <path>      source portrait (default assets/avatar/source-portrait.png)
 *   --cols <n>        columns (default 130)
 *   --crop x,y,w,h    crop in source pixels (default: full frame)
 *   --map <name>      direct | invert | mask | mask-invert | mask-lift
 *   --preview         print only
 *   --out <path>      output module (default src/data/glyph-portrait.ts)
 */

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const next = process.argv[i + 1];
  return next && !next.startsWith("--") ? next : true;
}

const CELL_ASPECT = 1.85;
const COLS = Number(arg("cols", 130));
const MAP = String(arg("map", "mask"));
const GAMMA = Number(arg("gamma", 0.9));
const CUT = Number(arg("cut", 0.1));
const BLUR = arg("blur", null);
const SRC = resolve(root, String(arg("src", "assets/avatar/source-portrait.png")));
const OUT = resolve(root, String(arg("out", "src/data/glyph-portrait.ts")));
const previewOnly = Boolean(arg("preview", false));

const png = PNG.sync.read(readFileSync(SRC));
const { width: W, height: H, data } = png;

const cropArg = arg("crop", null);
let [cx, cy, cw, ch] = cropArg
  ? String(cropArg)
      .split(",")
      .map((n) => Math.round(Number(n)))
  : [0, 0, W, H];

cx = Math.max(0, Math.min(W - 2, cx));
cy = Math.max(0, Math.min(H - 2, cy));
cw = Math.max(2, Math.min(W - cx, cw));
ch = Math.max(2, Math.min(H - cy, ch));

const ROWS = Math.round((COLS * ch) / cw / CELL_ASPECT);

const lum = new Float32Array(cw * ch);
for (let y = 0; y < ch; y++) {
  for (let x = 0; x < cw; x++) {
    const i = ((y + cy) * W + (x + cx)) * 4;
    lum[y * cw + x] = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  }
}

/** Separable box blur, radius in source pixels. One cell of blur removes texture noise. */
function boxBlur(input, radius) {
  if (radius <= 0) return input;
  const tmp = new Float32Array(input.length);
  const out = new Float32Array(input.length);
  const span = radius * 2 + 1;

  for (let y = 0; y < ch; y++) {
    const row = y * cw;
    let acc = 0;
    for (let k = -radius; k <= radius; k++) acc += input[row + Math.min(cw - 1, Math.max(0, k))];
    for (let x = 0; x < cw; x++) {
      tmp[row + x] = acc / span;
      const drop = Math.min(cw - 1, Math.max(0, x - radius));
      const add = Math.min(cw - 1, Math.max(0, x + radius + 1));
      acc += input[row + add] - input[row + drop];
    }
  }

  for (let x = 0; x < cw; x++) {
    let acc = 0;
    for (let k = -radius; k <= radius; k++) acc += tmp[Math.min(ch - 1, Math.max(0, k)) * cw + x];
    for (let y = 0; y < ch; y++) {
      out[y * cw + x] = acc / span;
      const drop = Math.min(ch - 1, Math.max(0, y - radius));
      const add = Math.min(ch - 1, Math.max(0, y + radius + 1));
      acc += tmp[add * cw + x] - tmp[drop * cw + x];
    }
  }
  return out;
}

const blurRadius = BLUR === null ? Math.round(cw / COLS) : Number(BLUR);
const tone = boxBlur(lum, blurRadius);

/**
 * Background: pixels that match a plane fitted to the studio backdrop AND are
 * connected to the frame edge. The plane absorbs the lighting vignette; the
 * connectivity rule keeps bright highlights inside the face from being cut out.
 */
function backgroundMask() {
  const plane = (() => {
    // Fit z = a + b*x + c*y over bright edge pixels, by least squares.
    const samples = [];
    const edge = Math.max(2, Math.round(Math.min(cw, ch) * 0.02));
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const onEdge = x < edge || x >= cw - edge || y < edge || y >= ch - edge;
        if (onEdge && lum[y * cw + x] > 110) samples.push([x, y, lum[y * cw + x]]);
      }
    }
    let n = samples.length || 1;
    let mx = 0;
    let my = 0;
    let mz = 0;
    for (const [x, y, z] of samples) {
      mx += x;
      my += y;
      mz += z;
    }
    mx /= n;
    my /= n;
    mz /= n;
    let sxx = 0;
    let sxy = 0;
    let syy = 0;
    let sxz = 0;
    let syz = 0;
    for (const [x, y, z] of samples) {
      const dx = x - mx;
      const dy = y - my;
      sxx += dx * dx;
      sxy += dx * dy;
      syy += dy * dy;
      sxz += dx * (z - mz);
      syz += dy * (z - mz);
    }
    const det = sxx * syy - sxy * sxy || 1;
    const b = (sxz * syy - syz * sxy) / det;
    const c = (syz * sxx - sxz * sxy) / det;
    const a = mz - b * mx - c * my;
    return (x, y) => a + b * x + c * y;
  })();

  const tol = 16;
  const candidate = new Uint8Array(cw * ch);
  for (let i = 0; i < candidate.length; i++) {
    const x = i % cw;
    const y = (i - x) / cw;
    if (Math.abs(lum[i] - plane(x, y)) <= tol) candidate[i] = 1;
  }

  // Keep only what reaches the frame edge.
  const mask = new Uint8Array(cw * ch);
  const stack = new Int32Array(cw * ch);
  let top = 0;
  const push = (i) => {
    if (candidate[i] && !mask[i]) {
      mask[i] = 1;
      stack[top++] = i;
    }
  };
  for (let x = 0; x < cw; x++) {
    push(x);
    push((ch - 1) * cw + x);
  }
  for (let y = 0; y < ch; y++) {
    push(y * cw);
    push(y * cw + cw - 1);
  }
  while (top > 0) {
    const i = stack[--top];
    const x = i % cw;
    const y = (i - x) / cw;
    if (x > 0) push(i - 1);
    if (x < cw - 1) push(i + 1);
    if (y > 0) push(i - cw);
    if (y < ch - 1) push(i + cw);
  }
  return mask;
}

const bg = backgroundMask();

/** Area-average downsample: each cell is the mean of the source pixels it covers. */
function downsample(weights) {
  const value = new Float32Array(COLS * ROWS);
  const cover = new Float32Array(COLS * ROWS);

  const sx = cw / COLS;
  const sy = ch / ROWS;

  for (let r = 0; r < ROWS; r++) {
    const y0 = r * sy;
    const y1 = y0 + sy;
    for (let c = 0; c < COLS; c++) {
      const x0 = c * sx;
      const x1 = x0 + sx;
      let sum = 0;
      let area = 0;
      for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
        const wy = Math.min(y + 1, y1) - Math.max(y, y0);
        if (wy <= 0) continue;
        for (let x = Math.floor(x0); x < Math.ceil(x1); x++) {
          const wx = Math.min(x + 1, x1) - Math.max(x, x0);
          if (wx <= 0) continue;
          const a = wx * wy;
          const i = y * cw + x;
          sum += weights ? weights[i] * a : tone[i] * a;
          area += a;
        }
      }
      value[r * COLS + c] = area > 0 ? sum / area : 0;
      cover[r * COLS + c] = area;
    }
  }
  return value;
}

const subjectWeights = new Float32Array(cw * ch);
for (let i = 0; i < bg.length; i++) subjectWeights[i] = bg[i] ? 0 : 255;

const subject = downsample(subjectWeights); // 255 where subject, 0 where background
const frame = downsample(null); // plain luminance of the whole frame

function percentiles(values) {
  const list = Array.from(values).sort((a, b) => a - b);
  const pick = (p) => list[Math.min(list.length - 1, Math.max(0, Math.round(p * (list.length - 1))))];
  return { lo: pick(0.02), hi: pick(0.98), mid: pick(0.5) };
}

const subjPx = [];
const framePx = [];
for (let i = 0; i < subject.length; i++) {
  if (subject[i] > 140) subjPx.push(frame[i]);
  framePx.push(frame[i]);
}

const sp = percentiles(subjPx);
const fp = percentiles(framePx);

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const norm = (v, lo, hi) => clamp((v - lo) / Math.max(1e-6, hi - lo), 0, 1);

/** OKLCH to sRGB, for previews only. */
function oklchToSrgb(L, C, h) {
  const rad = (h * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const enc = (v) => {
    const c = clamp(v, 0, 1);
    return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));
  };
  return [
    enc(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    enc(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    enc(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

let levels = new Uint8Array(COLS * ROWS);
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const i = r * COLS + c;
    const cellSubject = subject[i] / 255;
    const masked = cellSubject < 0.45;
    let v;
    if (MAP === "direct") {
      v = norm(frame[i], fp.lo, fp.hi);
    } else {
      // mask: the studio backdrop is blank; the subject keeps its own tone, lifted
      // slightly so hair and cloth hold their shape instead of going to noise.
      v = masked ? 0 : Math.pow(norm(frame[i], sp.lo, sp.hi), GAMMA);
    }

    levels[i] = v <= CUT ? 0 : clamp(Math.round(v * 8), 1, 8);
  }
}

if (arg("png", null)) {
  const out = resolve(root, String(arg("png")));
  const cwPx = 6;
  const chPx = Math.round(cwPx * CELL_ASPECT);

  // The eight glyph tokens, exactly as globals.css declares them.
  const GLYPH = [
    [0.3, 0.06, 146],
    [0.38, 0.08, 145],
    [0.47, 0.11, 144],
    [0.57, 0.14, 143],
    [0.67, 0.17, 142],
    [0.77, 0.19, 142],
    [0.86, 0.2, 141],
    [0.94, 0.12, 138],
  ].map(([L, C, h]) => oklchToSrgb(L, C, h));
  const ground = oklchToSrgb(0.125, 0.012, 150);

  const img = new PNG({ width: COLS * cwPx, height: ROWS * chPx });
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = ground[0];
    img.data[i + 1] = ground[1];
    img.data[i + 2] = ground[2];
    img.data[i + 3] = 255;
  }
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const l = levels[r * COLS + c];
      if (!l) continue;
      const [red, green, blue] = GLYPH[l - 1];
      for (let y = 0; y < chPx; y++) {
        for (let x = 0; x < cwPx; x++) {
          const i = ((r * chPx + y) * img.width + c * cwPx + x) * 4;
          img.data[i] = red;
          img.data[i + 1] = green;
          img.data[i + 2] = blue;
        }
      }
    }
  }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, PNG.sync.write(img));
  console.log(`wrote ${out} — ${COLS}x${ROWS}`);
  process.exit(0);
}

if (previewOnly) {
  const ramp = " .:-=+*#%@";
  const lines = [];
  for (let r = 0; r < ROWS; r++) {
    let line = "";
    for (let c = 0; c < COLS; c++) {
      const l = levels[r * COLS + c];
      line += l === 0 ? " " : ramp[Math.min(ramp.length - 1, 1 + Math.round((l / 8) * (ramp.length - 2)))];
    }
    lines.push(line.replace(/\s+$/, ""));
  }
  console.log(
    `${MAP} gamma ${GAMMA} cut ${CUT} blur ${blurRadius}px  crop ${cx},${cy},${cw},${ch}  grid ${COLS}x${ROWS}  subject ${((subjPx.length / (COLS * ROWS)) * 100).toFixed(0)}%  subject lum lo ${sp.lo.toFixed(0)} hi ${sp.hi.toFixed(0)}`,
  );
  console.log(lines.join("\n"));
  process.exit(0);
}

const rows = [];
for (let r = 0; r < ROWS; r++) {
  rows.push(Array.from(levels.subarray(r * COLS, (r + 1) * COLS)).join(""));
}

const module = `// Generated by scripts/make-glyph-portrait.mjs. Do not edit by hand.
// Source: a private portrait; only this quantised grid is published.
// Map: ${MAP}, gamma ${GAMMA}, cut ${CUT}, blur ${blurRadius}px.
// Crop: ${cx},${cy},${cw},${ch} of ${W}x${H}. Cell aspect ${CELL_ASPECT}.

export const glyphCols = ${COLS};
export const glyphRows = ${ROWS};
export const glyphRatio = ${CELL_ASPECT};
export const glyphLevels = [
${rows.map((row) => `  "${row}",`).join("\n")}
];
`;
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, module);
console.log(`wrote ${OUT} — ${COLS}x${ROWS}, ${rows.length} rows, map ${MAP}`);
