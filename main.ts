import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";

const RULE = "If a step can fail silently, make it fail loudly first: assert the result you expected before you trust the next line, and the bug will point at itself.";

function fail(message: string): never {
  throw new Error(message);
}

const rawDir = process.env.MAKEFUN_OUTPUT_DIR;
const outDir =
  rawDir !== undefined && rawDir.length > 0
    ? rawDir
    : resolve(process.cwd(), "output");

if (!isAbsolute(outDir)) {
  fail("MAKEFUN_OUTPUT_DIR must be an absolute path");
}

const chars = Array.from(RULE);
if (chars.length < 1 || chars.length > 200) {
  fail("rule length out of range");
}
for (const ch of chars) {
  const n = ch.codePointAt(0) as number;
  if ((n < 32 && n !== 10) || n === 127) {
    fail("control character in rule");
  }
}
if (RULE.trim().length === 0) {
  fail("rule is blank");
}

mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.txt");
writeFileSync(target, RULE, "utf8");
chmodSync(target, 0o644);
