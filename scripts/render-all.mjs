#!/usr/bin/env node
/**
 * Batch-render Univelcity Meta ad package.
 *
 * Usage:
 *   npm run render:meta              # all Meta formats → out/meta/{format}/
 *   npm run render:meta -- --format=reel
 *   npm run render:reel
 *   npm run render:feed
 *   npm run render:landscape
 *   npm run render:all               # alias of render:meta
 *
 * Writes out/meta/manifest.json with composition metadata for Ads Manager import later.
 */

import { execSync } from "node:child_process";
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  statSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import courses from "../src/data/courses.json" with { type: "json" };

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outRoot = join(root, "out", "meta");
const args = process.argv.slice(2);

/** @type {Record<string, { id: string, suffix: string, width: number, height: number, aspectLabel: string, placements: string[] }>} */
const FORMATS = {
  reel: {
    id: "reel",
    suffix: "reel",
    width: 1080,
    height: 1920,
    aspectLabel: "9:16",
    placements: [
      "instagram_reels",
      "instagram_stories",
      "facebook_reels",
      "facebook_stories",
    ],
  },
  "feed-45": {
    id: "feed-45",
    suffix: "feed-45",
    width: 1080,
    height: 1350,
    aspectLabel: "4:5",
    placements: ["instagram_feed", "facebook_feed"],
  },
  "feed-11": {
    id: "feed-11",
    suffix: "feed-11",
    width: 1080,
    height: 1080,
    aspectLabel: "1:1",
    placements: ["instagram_feed", "facebook_feed", "facebook_marketplace"],
  },
  landscape: {
    id: "landscape",
    suffix: "landscape",
    width: 1920,
    height: 1080,
    aspectLabel: "16:9",
    placements: ["facebook_in_stream", "facebook_feed_desktop", "youtube"],
  },
};

const FORMAT_ORDER = ["reel", "feed-45", "feed-11", "landscape"];

const formatArg = args.find((a) => a.startsWith("--format="));
const onlyFormats = formatArg
  ? formatArg
      .slice("--format=".length)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  : null;

// Legacy flags
const legacy = {
  landscape: args.includes("--landscape"),
  portrait: args.includes("--portrait") || args.includes("--reel"),
  feed: args.includes("--feed"),
};

const extraArgs = args
  .filter(
    (a) =>
      !a.startsWith("--format=") &&
      a !== "--landscape" &&
      a !== "--portrait" &&
      a !== "--reel" &&
      a !== "--feed",
  )
  .join(" ");

/** @returns {string[]} */
function selectedFormats() {
  if (onlyFormats?.length) {
    for (const id of onlyFormats) {
      if (!FORMATS[id]) {
        console.error(
          `Unknown format "${id}". Use: ${FORMAT_ORDER.join(", ")}`,
        );
        process.exit(1);
      }
    }
    return onlyFormats;
  }
  if (legacy.landscape || legacy.portrait || legacy.feed) {
    /** @type {string[]} */
    const ids = [];
    if (legacy.portrait) ids.push("reel");
    if (legacy.feed) ids.push("feed-45", "feed-11");
    if (legacy.landscape) ids.push("landscape");
    return ids;
  }
  return [...FORMAT_ORDER];
}

const formats = selectedFormats();
mkdirSync(outRoot, { recursive: true });

/** @type {{ compositionId: string, creative: string, courseId: string | null, format: string, aspect: string, width: number, height: number, placements: string[], file: string, path: string }[]} */
const jobs = [];

for (const formatId of formats) {
  const format = FORMATS[formatId];
  const dir = join(outRoot, format.suffix);
  mkdirSync(dir, { recursive: true });

  jobs.push({
    compositionId: `BrandPromo-${format.suffix}`,
    creative: "brand",
    courseId: null,
    format: format.id,
    aspect: format.aspectLabel,
    width: format.width,
    height: format.height,
    placements: format.placements,
    file: `brand-promo.mp4`,
    path: join(dir, "brand-promo.mp4"),
  });

  for (const c of courses) {
    jobs.push({
      compositionId: `Course-${c.id}-${format.suffix}`,
      creative: "course",
      courseId: c.id,
      format: format.id,
      aspect: format.aspectLabel,
      width: format.width,
      height: format.height,
      placements: format.placements,
      file: `course-${c.id}.mp4`,
      path: join(dir, `course-${c.id}.mp4`),
    });
  }
}

console.log(
  `Meta package: rendering ${jobs.length} compositions (${formats.join(", ")}) → ${relative(root, outRoot)}\n`,
);

const rendered = [];
const startedAt = new Date().toISOString();

for (const job of jobs) {
  const rel = relative(root, job.path);
  console.log(`→ ${job.compositionId} → ${rel}`);
  execSync(
    `npx remotion render ${job.compositionId} ${JSON.stringify(job.path)} ${extraArgs}`.trim(),
    { cwd: root, stdio: "inherit" },
  );

  const buf = readFileSync(job.path);
  const hash = createHash("sha256").update(buf).digest("hex").slice(0, 16);
  const stats = statSync(job.path);

  rendered.push({
    compositionId: job.compositionId,
    creative: job.creative,
    courseId: job.courseId,
    format: job.format,
    aspect: job.aspect,
    width: job.width,
    height: job.height,
    placements: job.placements,
    file: relative(outRoot, job.path),
    bytes: stats.size,
    sha256_16: hash,
    durationSeconds: 15,
    fps: 30,
    codec: "h264",
    container: "mp4",
  });
}

const manifest = {
  package: "meta",
  version: 1,
  generatedAt: startedAt,
  finishedAt: new Date().toISOString(),
  platform: "meta",
  formats: formats.map((id) => ({
    id: FORMATS[id].id,
    aspect: FORMATS[id].aspectLabel,
    width: FORMATS[id].width,
    height: FORMATS[id].height,
    placements: FORMATS[id].placements,
  })),
  defaults: {
    durationSeconds: 15,
    fps: 30,
    codec: "h264",
    container: "mp4",
  },
  assets: rendered,
};

const manifestPath = join(outRoot, "manifest.json");
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");

console.log(`\nDone. ${rendered.length} files + manifest → ${relative(root, outRoot)}`);
console.log(`Manifest: ${relative(root, manifestPath)}`);
