/**
 * Pure helper functions shared by the Cloudflare Worker avatar backend
 * and offline unit tests (no JSON imports or Cloudflare runtime globals).
 */

export const ORPHEUS_LIMIT = 200;
export const SAMPLE_RATE = 16000;
export const TOP_K = 4;

export type TextChunk = { text: string };

export type KeywordIndex = {
  size: number;
  docBags: Map<string, number>[];
  docLengths: number[];
  avgDocLength: number;
  docFreq: Map<string, number>;
};

export function tokens(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

export function buildKeywordIndex(chunks: readonly TextChunk[]): KeywordIndex {
  const docBags = chunks.map((chunk) => {
    const bag = new Map<string, number>();
    for (const token of tokens(chunk.text)) bag.set(token, (bag.get(token) ?? 0) + 1);
    return bag;
  });
  const docLengths = docBags.map((bag) => [...bag.values()].reduce((a, b) => a + b, 0));
  const avgDocLength = docLengths.reduce((a, b) => a + b, 0) / Math.max(1, docLengths.length);
  const docFreq = new Map<string, number>();
  for (const bag of docBags) {
    for (const token of bag.keys()) docFreq.set(token, (docFreq.get(token) ?? 0) + 1);
  }
  return { size: chunks.length, docBags, docLengths, avgDocLength, docFreq };
}

export function keywordRanking(index: KeywordIndex, question: string, limit = TOP_K * 2): number[] {
  const k1 = 1.2;
  const b = 0.75;
  const queryTokens = [...new Set(tokens(question))];
  const scores: { index: number; score: number }[] = [];
  for (let i = 0; i < index.size; i++) {
    const bag = index.docBags[i];
    const lengthNorm = 1 - b + (b * index.docLengths[i]) / index.avgDocLength;
    let score = 0;
    for (const token of queryTokens) {
      const tf = bag.get(token) ?? 0;
      if (!tf) continue;
      const df = index.docFreq.get(token) ?? 0;
      const idf = Math.log(1 + (index.size - df + 0.5) / (df + 0.5));
      score += (idf * (tf * (k1 + 1))) / (tf + k1 * lengthNorm);
    }
    if (score > 0) scores.push({ index: i, score });
  }
  return scores
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((s) => s.index);
}

export function pcmToWav(pcm: ArrayBuffer): Blob {
  const dataLength = pcm.byteLength;
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);
  const writeString = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
  };
  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataLength, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, dataLength, true);
  new Uint8Array(buffer, 44).set(new Uint8Array(pcm));
  return new Blob([buffer], { type: "audio/wav" });
}

export function speechChunks(text: string): string[] {
  const chunks: string[] = [];
  let remaining = text.split(/\s+/).join(" ").trim();
  while (remaining.length > ORPHEUS_LIMIT) {
    const windowText = remaining.slice(0, ORPHEUS_LIMIT + 1);
    let boundary =
      Math.max(
        windowText.lastIndexOf(". "),
        windowText.lastIndexOf("! "),
        windowText.lastIndexOf("? "),
      ) + 1;
    if (boundary < ORPHEUS_LIMIT / 2) boundary = windowText.lastIndexOf(" ");
    if (boundary <= 0) boundary = ORPHEUS_LIMIT;
    chunks.push(remaining.slice(0, boundary));
    remaining = remaining.slice(boundary).trimStart();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}
