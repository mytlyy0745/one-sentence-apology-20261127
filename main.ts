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
    `entry must be ${GATE_MIN_CHARS}-${GATE_MAX_CHARS} characters, got ${trimmed.length}`,
  );
}
if (trimmed !== text) {
  throw new Error("entry must not have leading or trailing whitespace");
}

// Gate: one clean sentence — exactly one sentence terminator, at the end,
// and no line breaks inside.
if (/[\r\n]/.test(text)) {
  throw new Error("entry must be a single line");
}
const terminators = text.match(/[.!?]/g) ?? [];
if (terminators.length !== 1 || !/[.!?]$/.test(text)) {
  throw new Error("entry must be exactly one sentence");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), text, "utf8");
console.log(`wrote ${join(outDir, "entry.txt")} (${text.length} chars)`);
