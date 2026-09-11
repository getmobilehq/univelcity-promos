#!/usr/bin/env node
/**
 * Generate (or refresh) ElevenLabs voiceovers for brand + courses.
 *
 * Usage:
 *   npm run audio:generate
 *   npm run audio:generate -- --force
 *   npm run audio:generate -- --only=brand,vibe-coding
 *
 * Env (.env or shell):
 *   ELEVENLABS_API_KEY   required
 *   ELEVENLABS_VOICE_ID  optional (default: Rachel — clear ad VO)
 *   ELEVENLABS_MODEL_ID  optional (default: eleven_multilingual_v2)
 *
 * Writes:
 *   public/audio/{brand|course-<id>}.mp3
 *   public/audio/{...}.meta.json   (content hash for skip-if-unchanged)
 *   public/audio/index.json        (manifest for tooling)
 */

import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import courses from "../src/data/courses.json" with { type: "json" };

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const audioDir = join(root, "public", "audio");

// ── env ──────────────────────────────────────────────────────────────
loadDotEnv(join(root, ".env"));

const API_KEY = process.env.ELEVENLABS_API_KEY?.trim();
/** Default: Rachel (ElevenLabs stock) — override for brand voice clone */
const VOICE_ID =
  process.env.ELEVENLABS_VOICE_ID?.trim() || "21m00Tcm4TlvDq8ikWAM";
const MODEL_ID =
  process.env.ELEVENLABS_MODEL_ID?.trim() || "eleven_multilingual_v2";

const args = process.argv.slice(2);
const force = args.includes("--force");
const onlyArg = args.find((a) => a.startsWith("--only="));
const only = onlyArg
  ? new Set(
      onlyArg
        .slice("--only=".length)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    )
  : null;

const brandVoiceoverText =
  "The world is changing. Your skills should change too. " +
  "Learn to build with AI — live, hands-on — at Univelcity. " +
  "Browse courses today.";

function courseVoiceoverText(course) {
  if (course.voiceover?.trim()) return course.voiceover.trim();
  return `${course.title}. ${course.tagline} ${course.cta} at Univelcity.`;
}

/** @type {{ id: string, fileBase: string, text: string }[]} */
const jobs = [
  {
    id: "brand",
    fileBase: "brand",
    text: brandVoiceoverText,
  },
  ...courses.map((c) => ({
    id: c.id,
    fileBase: `course-${c.id}`,
    text: courseVoiceoverText(c),
  })),
].filter((j) => !only || only.has(j.id) || only.has(j.fileBase));

if (!API_KEY) {
  console.error(
    "Missing ELEVENLABS_API_KEY.\n" +
      "  1. Copy .env.example → .env\n" +
      "  2. Add your key from https://elevenlabs.io/app/settings/api-keys\n",
  );
  process.exit(1);
}

mkdirSync(audioDir, { recursive: true });

console.log(
  `ElevenLabs VO · voice=${VOICE_ID} · model=${MODEL_ID} · ${jobs.length} job(s)${force ? " · force" : ""}\n`,
);

const index = [];
let generated = 0;
let skipped = 0;

for (const job of jobs) {
  const mp3Path = join(audioDir, `${job.fileBase}.mp3`);
  const metaPath = join(audioDir, `${job.fileBase}.meta.json`);
  const hash = contentHash({
    text: job.text,
    voiceId: VOICE_ID,
    modelId: MODEL_ID,
  });

  if (!force && existsSync(mp3Path) && existsSync(metaPath)) {
    try {
      const prev = JSON.parse(readFileSync(metaPath, "utf8"));
      if (prev.hash === hash) {
        console.log(`skip  ${job.fileBase}.mp3  (unchanged)`);
        skipped++;
        index.push({
          id: job.id,
          file: `audio/${job.fileBase}.mp3`,
          hash,
          skipped: true,
        });
        continue;
      }
    } catch {
      // regenerate on bad meta
    }
  }

  console.log(`gen   ${job.fileBase}.mp3`);
  console.log(`      “${truncate(job.text, 72)}”`);

  const audio = await synthesize(job.text);
  writeFileSync(mp3Path, audio);

  const meta = {
    id: job.id,
    file: `${job.fileBase}.mp3`,
    text: job.text,
    voiceId: VOICE_ID,
    modelId: MODEL_ID,
    hash,
    bytes: audio.length,
    generatedAt: new Date().toISOString(),
  };
  writeFileSync(metaPath, JSON.stringify(meta, null, 2) + "\n");

  generated++;
  index.push({
    id: job.id,
    file: `audio/${job.fileBase}.mp3`,
    hash,
    bytes: audio.length,
    skipped: false,
  });
}

writeFileSync(
  join(audioDir, "index.json"),
  JSON.stringify(
    {
      provider: "elevenlabs",
      voiceId: VOICE_ID,
      modelId: MODEL_ID,
      generatedAt: new Date().toISOString(),
      assets: index,
    },
    null,
    2,
  ) + "\n",
);

console.log(
  `\nDone. generated=${generated} skipped=${skipped} → public/audio/`,
);

// ── helpers ──────────────────────────────────────────────────────────

function contentHash(payload) {
  return createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex")
    .slice(0, 16);
}

function truncate(s, n) {
  return s.length <= n ? s : s.slice(0, n - 1) + "…";
}

function loadDotEnv(path) {
  if (!existsSync(path)) return;
  const text = readFileSync(path, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

async function synthesize(text) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "audio/mpeg",
      "Content-Type": "application/json",
      "xi-api-key": API_KEY,
    },
    body: JSON.stringify({
      text,
      model_id: MODEL_ID,
      voice_settings: {
        stability: 0.45,
        similarity_boost: 0.75,
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(
      `ElevenLabs ${res.status} ${res.statusText}: ${body.slice(0, 400)}`,
    );
  }

  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1000) {
    throw new Error(`Unexpected tiny audio response (${buf.length} bytes)`);
  }
  return buf;
}
