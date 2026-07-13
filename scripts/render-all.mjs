#!/usr/bin/env node
/**
 * Batch-render brand + all course promos to out/
 *
 * Usage:
 *   npm run render:all
 *   npm run render:all -- --codec=h264
 */

import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import courses from "../src/data/courses.json" with { type: "json" };

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outDir = join(root, "out");
const extraArgs = process.argv.slice(2).join(" ");

mkdirSync(outDir, { recursive: true });

const compositions = [
  { id: "BrandPromo", file: "brand-promo.mp4" },
  ...courses.map((c) => ({
    id: `Course-${c.id}`,
    file: `course-${c.id}.mp4`,
  })),
];

console.log(`Rendering ${compositions.length} compositions → ${outDir}\n`);

for (const { id, file } of compositions) {
  const output = join(outDir, file);
  console.log(`→ ${id} → ${file}`);
  execSync(
    `npx remotion render ${id} ${JSON.stringify(output)} ${extraArgs}`.trim(),
    { cwd: root, stdio: "inherit" },
  );
}

console.log(`\nDone. Files in ${outDir}`);
