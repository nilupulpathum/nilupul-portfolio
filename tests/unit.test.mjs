import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { renderMarkdown } from "../src/lib/markdown.ts";
import { projects } from "../src/lib/projects.ts";
import { caseStudies, caseStudyBySlug } from "../src/lib/case-studies.ts";
import { cvPath, hasCv } from "../src/lib/cv.ts";
import {
  ORPHEUS_LIMIT,
  buildKeywordIndex,
  keywordRanking,
  pcmToWav,
  speechChunks,
} from "../worker/src/helpers.ts";

describe("markdown renderer", () => {
  it("renders headings, lists, code fences, blockquotes, rules, and inline formatting", () => {
    const md = [
      "## Section",
      "### Subheading",
      "A paragraph with `code`, **bold**, and *italic*.",
      "",
      "- one",
      "- two",
      "",
      "1. first",
      "2. second",
      "",
      "> quoted line",
      "",
      "---",
      "",
      "```ts",
      "const x = 1 < 2;",
      "```",
    ].join("\n");

    const html = renderMarkdown(md);
    assert.match(html, /<h2>Section<\/h2>/);
    assert.match(html, /<h3>Subheading<\/h3>/);
    assert.match(html, /<p>A paragraph with <code>code<\/code>, <strong>bold<\/strong>, and <em>italic<\/em>\.<\/p>/);
    assert.match(html, /<ul><li>one<\/li><li>two<\/li><\/ul>/);
    assert.match(html, /<ol><li>first<\/li><li>second<\/li><\/ol>/);
    assert.match(html, /<blockquote><p>quoted line<\/p><\/blockquote>/);
    assert.match(html, /<hr>/);
    assert.match(html, /<pre><code>const x = 1 &lt; 2;<\/code><\/pre>/);
  });

  it("escapes raw HTML and enforces the link protocol allowlist", () => {
    const md = [
      '<script>alert("xss")</script>',
      "[safe](https://nilupulpathum.me)",
      "[mail](mailto:n.pathumliyanarachchi@gmail.com)",
      "[rel](/work)",
      "[hash](#about)",
      "[evil](javascript:alert)",
    ].join("\n\n");

    const html = renderMarkdown(md);
    assert.ok(!html.includes("<script>"));
    assert.ok(html.includes("&lt;script&gt;"));
    assert.match(html, /<a href="https:\/\/nilupulpathum\.me" target="_blank" rel="noreferrer">safe<\/a>/);
    assert.match(html, /<a href="mailto:n\.pathumliyanarachchi@gmail\.com">mail<\/a>/);
    assert.match(html, /<a href="\/work">rel<\/a>/);
    assert.match(html, /<a href="#about">hash<\/a>/);
    assert.ok(!html.includes("javascript:"));
    assert.ok(html.includes("<p>evil</p>"));
  });
});

describe("projects and case studies", () => {
  it("keeps all 6 projects in sync with non-empty case studies", () => {
    assert.equal(projects.length, 6);
    assert.equal(caseStudies.length, 6);
    for (const project of projects) {
      const study = caseStudyBySlug(project.slug);
      assert.ok(study, `missing case study for ${project.slug}`);
      assert.ok(study.sections.length > 0, `empty sections for ${project.slug}`);
      assert.ok(study.summary.length > 0, `empty summary for ${project.slug}`);
    }
  });
});

describe("cv configuration", () => {
  it("reports the committed PDF path", () => {
    assert.equal(hasCv(), true);
    assert.equal(cvPath, "/cv/nilupul-pathum.pdf");
  });
});

describe("worker helpers", () => {
  it("splits speech chunks within the Orpheus character limit", () => {
    const text =
      "First sentence about Nilupul studying Computer Science at UCSC. " +
      "Second sentence describing YouthNexus, ArchGuard, and ComfyUI-DLSS5-Neural. " +
      "Third sentence explaining the Cloudflare Worker avatar backend and Groq speech pipeline.";
    const chunks = speechChunks(text);
    assert.ok(chunks.length >= 2);
    for (const chunk of chunks) {
      assert.ok(chunk.length <= ORPHEUS_LIMIT, `chunk exceeded limit: ${chunk.length}`);
    }
    assert.equal(chunks.join(" "), text);
  });

  it("wraps PCM16 bytes in a valid RIFF/WAVE header", async () => {
    const pcm = new Uint8Array(320).buffer;
    const blob = pcmToWav(pcm);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    assert.equal(bytes.byteLength, 44 + 320);
    assert.equal(String.fromCharCode(...bytes.slice(0, 4)), "RIFF");
    assert.equal(String.fromCharCode(...bytes.slice(8, 12)), "WAVE");
    assert.equal(String.fromCharCode(...bytes.slice(36, 40)), "data");
  });

  it("ranks relevant chunks higher using BM25", () => {
    const chunks = [
      { text: "ArchGuard is a deterministic architecture enforcement CLI for Python." },
      { text: "YouthNexus manages youth clubs under the NYSC in Sri Lanka." },
      { text: "Handwritten Digit Recognizer uses TensorFlow and Keras on MNIST." },
    ];
    const index = buildKeywordIndex(chunks);
    const hits = keywordRanking(index, "What is ArchGuard?");
    assert.equal(hits[0], 0);
  });
});
