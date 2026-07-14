#!/usr/bin/env node
/**
 * Batch-render brand + all course promos (16:9 and 9:16) to out/
 *
 * Usage:
 *   npm run render:all
 *   npm run render:all -- --codec=h264
 *   npm run render:landscape
 *   npm run render:portrait
 */

import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import courses from "../src/data/courses.json" with { type: "json" };

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outDir = join(root, "out");
const args = process.argv.slice(2);

const formatFlag = args.find((a) => a === "--landscape" || a === "--portrait");
const extraArgs = args.filter((a) => a !== "--landscape" && a !== "--portrait").join(" ");

mkdirSync(outDir, { recursive: true });

const wantLandscape = !formatFlag || formatFlag === "--landscape";
const wantPortrait = !formatFlag || formatFlag === "--portrait";

/** @type {{ id: string, file: string }[]} */
const compositions = [];

if (wantLandscape) {
  compositions.push({ id: "BrandPromo", file: "brand-promo.mp4" });
  for (const c of courses) {
    compositions.push({
      id: `Course-${c.id}`,
      file: `course-${c.id}.mp4`,
    });
  }
}

if (wantPortrait) {
  compositions.push({ id: "BrandPromo-9x16", file: "brand-promo-9x16.mp4" });
  for (const c of courses) {
    compositions.push({
      id: `Course-${c.id}-9x16`,
      file: `course-${c.id}-9x16.mp4`,
    });
  }
}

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
