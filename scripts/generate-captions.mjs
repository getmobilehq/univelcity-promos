#!/usr/bin/env node
/**
 * Align existing ElevenLabs VO to word-level timestamps for burned-in captions.
 *
 * Prefers ElevenLabs Forced Alignment (keeps the cached MP3). Falls back to
 * local Whisper word timestamps, then a character-weighted duration estimate.
 *
 * Usage:
 *   npm run captions:generate
 *   npm run captions:generate -- --force
 *   npm run captions:generate -- --only=brand,vibe-coding
 *
 * Writes public/audio/{brand|course-<id>}.captions.json
 */

import {
  existsSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  mkdtempSync,
  rmSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const audioDir = join(root, "public", "audio");

loadDotEnv(join(root, ".env"));

const API_KEY = process.env.ELEVENLABS_API_KEY?.trim();
const args = process.argv.slice(2);
const force = args.includes("--force");
const refine = args.includes("--refine");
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

const metas = readdirSync(audioDir)
  .filter((f) => f.endsWith(".meta.json"))
  .map((f) => {
    const meta = JSON.parse(readFileSync(join(audioDir, f), "utf8"));
    return { ...meta, metaFile: f };
  })
  .filter((m) => !only || only.has(m.id) || only.has(m.file.replace(/\.mp3$/, "")));

if (!metas.length) {
  console.error("No audio meta files found. Run `npm run audio:generate` first.");
  process.exit(1);
}

console.log(
  `Captions · ${metas.length} track(s)${force ? " · force" : ""}${API_KEY ? "" : " · no API key (estimate)"}\n`,
);

let aligned = 0;
let estimated = 0;
let skipped = 0;
let elevenLabsDisabled = !API_KEY;

for (const meta of metas) {
  const mp3Path = join(audioDir, meta.file);
  const outPath = join(audioDir, meta.file.replace(/\.mp3$/, ".captions.json"));

  if (!existsSync(mp3Path)) {
    console.warn(`skip  ${meta.file}  (missing mp3)`);
    skipped++;
    continue;
  }

  const durationSec = probeDuration(mp3Path);

  if (refine && existsSync(outPath)) {
    try {
      const prev = JSON.parse(readFileSync(outPath, "utf8"));
      if (Array.isArray(prev.words) && prev.words.length) {
        const cleaned = cleanWords(prev.words, meta.text, durationSec * 1000);
        const payload = {
          ...prev,
          words: cleaned,
          generatedAt: new Date().toISOString(),
        };
        writeFileSync(outPath, JSON.stringify(payload, null, 2) + "\n");
        console.log(
          `clean  ${meta.file.replace(/\.mp3$/, ".captions.json")}  (${prev.words.length} → ${cleaned.length} words)`,
        );
        aligned++;
        continue;
      }
    } catch (err) {
      console.warn(`warn  ${meta.id}: refine failed (${shortErr(err)})`);
    }
  }

  if (!force && !refine && existsSync(outPath)) {
    try {
      const prev = JSON.parse(readFileSync(outPath, "utf8"));
      if (prev.hash === meta.hash && Array.isArray(prev.words) && prev.words.length) {
        console.log(`skip  ${meta.file.replace(/\.mp3$/, ".captions.json")}  (unchanged)`);
        skipped++;
        continue;
      }
    } catch {
      // regenerate on bad captions file
    }
  }

  let words = null;
  let provider = "estimate";

  if (!elevenLabsDisabled) {
    try {
      words = await alignElevenLabs(mp3Path, meta.file, meta.text);
      provider = "elevenlabs-forced-alignment";
    } catch (err) {
      const msg = shortErr(err);
      console.warn(
        `warn  ${meta.id}: ElevenLabs alignment failed (${msg}). Trying Whisper.`,
      );
      if (/401|payment|unauthorized/i.test(msg)) {
        elevenLabsDisabled = true;
      }
    }
  }

  if (!words?.length) {
    try {
      words = alignWhisper(mp3Path, meta.text);
      provider = "whisper";
    } catch (err) {
      console.warn(
        `warn  ${meta.id}: Whisper failed (${shortErr(err)}). Using estimate.`,
      );
    }
  }

  if (!words?.length) {
    words = estimateWords(meta.text, durationSec);
    provider = "estimate";
  }

  words = cleanWords(words, meta.text, durationSec * 1000);

  const payload = {
    id: meta.id,
    file: meta.file,
    hash: meta.hash,
    provider,
    durationMs: Math.round(durationSec * 1000),
    words,
    generatedAt: new Date().toISOString(),
  };

  writeFileSync(outPath, JSON.stringify(payload, null, 2) + "\n");
  const label = provider === "estimate" ? "est " : "align";
  console.log(
    `${label}  ${meta.file.replace(/\.mp3$/, ".captions.json")}  (${words.length} words, ${durationSec.toFixed(2)}s)`,
  );
  if (provider === "estimate") estimated++;
  else aligned++;
}

console.log(
  `\nDone. aligned=${aligned} estimated=${estimated} skipped=${skipped} → public/audio/`,
);

// ── helpers ──────────────────────────────────────────────────────────

async function alignElevenLabs(mp3Path, filename, text) {
  const buf = readFileSync(mp3Path);
  const form = new FormData();
  form.append(
    "file",
    new Blob([new Uint8Array(buf)], { type: "audio/mpeg" }),
    filename,
  );
  form.append("text", text);

  const res = await fetch("https://api.elevenlabs.io/v1/forced-alignment", {
    method: "POST",
    headers: { "xi-api-key": API_KEY },
    body: form,
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${body.slice(0, 240)}`);
  }

  const data = await res.json();
  const raw = Array.isArray(data.words) ? data.words : [];
  const words = raw
    .map((w) => ({
      text: String(w.text ?? "").trim(),
      startMs: Math.round(Number(w.start) * 1000),
      endMs: Math.round(Number(w.end) * 1000),
    }))
    .filter((w) => w.text.length > 0 && Number.isFinite(w.startMs));

  if (!words.length) {
    throw new Error("alignment returned no words");
  }
  return words;
}

function alignWhisper(mp3Path, script) {
  const dir = mkdtempSync(join(tmpdir(), "univel-captions-"));
  try {
    execFileSync(
      "whisper",
      [
        mp3Path,
        "--model",
        "base.en",
        "--language",
        "en",
        "--task",
        "transcribe",
        "--word_timestamps",
        "True",
        "--output_format",
        "json",
        "--output_dir",
        dir,
        "--fp16",
        "False",
        "--verbose",
        "False",
        "--initial_prompt",
        script,
      ],
      { stdio: ["ignore", "pipe", "pipe"] },
    );

    const jsonName = readdirSync(dir).find((f) => f.endsWith(".json"));
    if (!jsonName) throw new Error("whisper produced no json");
    const data = JSON.parse(readFileSync(join(dir, jsonName), "utf8"));
    const words = [];
    for (const seg of data.segments ?? []) {
      for (const w of seg.words ?? []) {
        const text = String(w.word ?? w.text ?? "").trim();
        if (!text) continue;
        words.push({
          text,
          startMs: Math.round(Number(w.start) * 1000),
          endMs: Math.round(Number(w.end) * 1000),
        });
      }
    }
    if (!words.length) throw new Error("whisper returned no words");
    return words;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Drop punctuation tokens, merge hyphen fragments, trim Whisper loops. */
function cleanWords(words, script, durationMs) {
  const merged = [];
  for (const raw of words) {
    const text = String(raw.text ?? "").trim();
    if (!text) continue;
    if (/^[—–−]+$/.test(text)) {
      if (merged.length && !/[—–−-]$/.test(merged[merged.length - 1].text)) {
        merged[merged.length - 1].text += " —";
      }
      continue;
    }
    if (/^[.,;:!?“”"']+$/.test(text)) continue;
    if (merged.length && /^[-']/.test(text)) {
      const prev = merged[merged.length - 1];
      prev.text += text;
      prev.endMs = Math.max(prev.endMs, raw.endMs);
      continue;
    }
    merged.push({
      text,
      startMs: raw.startMs,
      endMs: raw.endMs,
    });
  }

  for (let i = 0; i < merged.length; i++) {
    if (merged[i].endMs <= merged[i].startMs) {
      const next = merged[i + 1];
      const gap = next ? next.startMs - merged[i].startMs : 120;
      merged[i].endMs = merged[i].startMs + Math.max(60, Math.min(140, gap || 120));
    }
  }

  const expected = (script.match(/\S+/g) ?? []).filter(
    (t) => !/^[—–−\-.,;:!?“”"']+$/.test(t),
  );
  let trimmed = merged;
  if (expected.length && merged.length > expected.length) {
    trimmed = merged.slice(0, expected.length);
  }

  if (trimmed.length >= 8) {
    const lastStart = trimmed[trimmed.length - 1].startMs;
    let i = trimmed.length - 1;
    while (i > 0 && Math.abs(trimmed[i].startMs - lastStart) < 40) i--;
    const cluster = trimmed.length - 1 - i;
    if (cluster >= 5) trimmed = trimmed.slice(0, i + 1);
  }

  const cutoff = durationMs > 0 ? durationMs + 200 : Infinity;
  return trimmed.filter((w) => w.startMs <= cutoff);
}

function estimateWords(text, durationSec) {
  const tokens = text.match(/\S+/g) ?? [];
  if (!tokens.length) return [];
  const totalChars = tokens.reduce((s, t) => s + t.length, 0) || 1;
  const lead = 0.08;
  const usable = Math.max(0.4, durationSec - 0.2);
  let t = lead;
  return tokens.map((token) => {
    const dur = (token.length / totalChars) * usable;
    const startMs = Math.round(t * 1000);
    t += dur;
    return { text: token, startMs, endMs: Math.round(t * 1000) };
  });
}

function probeDuration(mp3Path) {
  try {
    const out = execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        mp3Path,
      ],
      { encoding: "utf8" },
    ).trim();
    const n = Number(out);
    if (Number.isFinite(n) && n > 0) return n;
  } catch {
    // fall through
  }
  return 10;
}

function shortErr(err) {
  const msg = err?.message ? String(err.message) : String(err);
  return msg.replace(/\s+/g, " ").slice(0, 160);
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
