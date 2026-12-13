// Export case-study copy (src/lib/case-studies.ts) to JSON for the RAG
// indexer (backend/rag_index.py). The site copy stays the single source
// of truth; this generated file is committed so indexing never drifts.
// Run: npm run rag:export
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = join(root, "src/lib/case-studies.ts");
const outPath = join(root, "content/knowledge-base/case-studies.json");

const source = readFileSync(sourcePath, "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});

const tmpDir = mkdtempSync(join(tmpdir(), "rag-export-"));
const tmpFile = join(tmpDir, "case-studies.mjs");
writeFileSync(tmpFile, outputText);
const { caseStudies } = await import(pathToFileURL(tmpFile).href);

const payload = {
  _meta: {
    generatedFrom: "src/lib/case-studies.ts",
    generator: "scripts/export-rag-case-studies.mjs (npm run rag:export)",
    note: "Generated file — edit case-studies.ts instead, then re-run the exporter.",
  },
  studies: caseStudies,
};

writeFileSync(outPath, JSON.stringify(payload, null, 2) + "\n");
console.log(`wrote ${outPath} (${caseStudies.length} case studies)`);
