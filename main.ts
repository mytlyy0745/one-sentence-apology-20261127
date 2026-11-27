// one-sentence-apology-20261127
// Reads entry.txt (the single-sentence apology) from beside this script,
// validates it against the competition gate, and writes it byte-identical
// to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).
// Node 22+, standard library only. Deterministic: same bytes every run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 200;

const scriptDir = dirname(fileURLToPath(import.meta.url));
const entryPath = join(scriptDir, "entry.txt");

const text = readFileSync(entryPath, "utf8");

// Gate: UTF-8 text of 1 to 200 characters, not only white space.
const trimmed = text.trim();
if (trimmed.length < GATE_MIN_CHARS || trimmed.length > GATE_MAX_CHARS) {
  throw new Error(
    `gate (length 1-200 chars): entry is ${trimmed.length} chars, outside 1-200`,
  );
}
if (trimmed !== text) {
  throw new Error(
    "gate (no leading/trailing whitespace): entry has leading or trailing whitespace",
  );
}

// Gate: one clean sentence — exactly one sentence terminator, at the end,
// and no line breaks inside.
if (/[\r\n]/.test(text)) {
  throw new Error("gate (single line): entry contains a line break");
}
const terminators = text.match(/[.!?]/g) ?? [];
if (terminators.length !== 1 || !/[.!?]$/.test(text)) {
  throw new Error(
    `gate (exactly one sentence): found ${terminators.length} sentence terminator(s), expected exactly 1 at the end`,
  );
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");
try {
  mkdirSync(outDir, { recursive: true });
} catch (err) {
  throw new Error(
    `cannot create output dir ${outDir}: ${(err as Error).message}`,
  );
}
try {
  writeFileSync(outPath, text, "utf8");
} catch (err) {
  throw new Error(`cannot write ${outPath}: ${(err as Error).message}`);
}
// Read back and verify the written file is byte-identical to the entry.
const written = readFileSync(outPath);
if (!written.equals(Buffer.from(text, "utf8"))) {
  throw new Error(
    `verification failed: ${outPath} does not match entry.txt byte-for-byte`,
  );
}
console.log(`wrote ${outPath} (${text.length} chars, verified byte-identical)`);
