#!/usr/bin/env node
/**
 * Meta Marketing API publish adapter.
 *
 * Default is dry-run (prints payloads, touches nothing). Live calls never
 * create a campaign or set a budget. Ads, if created, are always PAUSED.
 *
 * Usage:
 *   npm run ads:publish                         # dry-run
 *   npm run ads:publish -- --live --upload      # upload videos to ad account
 *   npm run ads:publish -- --live --upload --creatives
 *   npm run ads:publish -- --live --creatives --ads   # needs META_ADSET_ID
 *   npm run ads:publish -- --format=reel --only=brand,vibe-coding
 *
 * Env (.env):
 *   META_ACCESS_TOKEN          required for --live
 *   META_AD_ACCOUNT_ID         required for --live (act_… or digits)
 *   META_PAGE_ID               required for --creatives
 *   META_INSTAGRAM_USER_ID     optional
 *   META_ADSET_ID              required for --ads (existing ad set)
 *   META_GRAPH_VERSION         optional (default v22.0)
 *
 * Writes out/meta/ads-manager/publish-state.json (video / creative / ad ids).
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outDir = join(root, "out", "meta", "ads-manager");
const statePath = join(outDir, "publish-state.json");
const creativesPath = join(outDir, "creatives.json");

loadDotEnv(join(root, ".env"));

const args = process.argv.slice(2);
const live = args.includes("--live");
const doUpload = args.includes("--upload");
const doCreatives = args.includes("--creatives");
const doAds = args.includes("--ads");
const formatArg = args.find((a) => a.startsWith("--format="));
const onlyArg = args.find((a) => a.startsWith("--only="));
const onlyFormats = formatArg
  ? formatArg.slice("--format=".length).split(",").map((s) => s.trim())
  : null;
const only = onlyArg
  ? new Set(
      onlyArg
        .slice("--only=".length)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    )
  : null;

if (!existsSync(creativesPath)) {
  console.error("Missing out/meta/ads-manager/creatives.json. Run `npm run ads:export` first.");
  process.exit(1);
}

const bundle = JSON.parse(readFileSync(creativesPath, "utf8"));
const jobs = bundle.creatives.filter((c) => {
  if (only && !only.has(c.creativeId) && !only.has(c.format)) return false;
  if (onlyFormats && !onlyFormats.includes(c.format)) return false;
  return true;
});

const token = process.env.META_ACCESS_TOKEN?.trim();
const adAccountRaw = process.env.META_AD_ACCOUNT_ID?.trim();
const adAccount = adAccountRaw
  ? adAccountRaw.startsWith("act_")
    ? adAccountRaw
    : `act_${adAccountRaw}`
  : "";
const pageId = process.env.META_PAGE_ID?.trim();
const igUserId = process.env.META_INSTAGRAM_USER_ID?.trim();
const adsetId = process.env.META_ADSET_ID?.trim();
const version = process.env.META_GRAPH_VERSION?.trim() || "v22.0";
const graph = `https://graph.facebook.com/${version}`;
const graphVideo = `https://graph-video.facebook.com/${version}`;

const state = existsSync(statePath)
  ? JSON.parse(readFileSync(statePath, "utf8"))
  : { videos: {}, creatives: {}, ads: {} };

console.log(
  `Meta publish · ${live ? "LIVE" : "dry-run"} · ${jobs.length} creative(s)` +
    `${doUpload ? " · upload" : ""}${doCreatives ? " · creatives" : ""}${doAds ? " · ads" : ""}\n`,
);

if (live) {
  const missing = [];
  if (!token) missing.push("META_ACCESS_TOKEN");
  if (!adAccount) missing.push("META_AD_ACCOUNT_ID");
  if (doCreatives && !pageId) missing.push("META_PAGE_ID");
  if (doAds && !adsetId) missing.push("META_ADSET_ID");
  if (missing.length) {
    console.error(
      "Live publish refused. Missing:\n" +
        missing.map((k) => `  - ${k}`).join("\n") +
        "\nAdd them to .env. Ads are always created PAUSED; this script never sets a budget.",
    );
    process.exit(1);
  }
  if (doAds) {
    console.log(
      "Note: --ads attaches PAUSED ads to an existing ad set. It will not create a campaign or spend.\n",
    );
  }
} else if (doUpload || doCreatives || doAds) {
  console.log("Flags --upload/--creatives/--ads are no-ops without --live (dry-run).\n");
}

let uploaded = 0;
let createdCreatives = 0;
let createdAds = 0;
let skipped = 0;

for (const job of jobs) {
  const fileKey = job.file || job.name;
  const videoPath = job.path ? join(root, job.path) : null;

  console.log(`→ ${job.name}`);
  console.log(`   file ${job.file || "(none)"}`);
  console.log(`   cta  ${job.pagePost.asset_feed_spec.call_to_action_types.join(", ")}`);
  console.log(
    `   copy ${job.pagePost.asset_feed_spec.bodies.length} bodies · ${job.pagePost.asset_feed_spec.titles.length} titles`,
  );

  if (!live) {
    skipped++;
    continue;
  }

  let videoId = state.videos[fileKey]?.id;
  if (doUpload) {
    if (!videoPath || !existsSync(videoPath)) {
      console.error(`   skip upload — missing ${videoPath}`);
    } else if (videoId && state.videos[fileKey]?.bytes === fileSize(videoPath)) {
      console.log(`   video ${videoId} (cached)`);
    } else {
      videoId = await uploadVideo(videoPath, job.name);
      state.videos[fileKey] = {
        id: videoId,
        file: job.file,
        bytes: fileSize(videoPath),
        uploadedAt: new Date().toISOString(),
      };
      saveState(state);
      uploaded++;
      console.log(`   video ${videoId}`);
      await waitUntilReady(videoId);
    }
  }

  if (doCreatives) {
    if (!videoId) {
      console.error("   skip creative — no video id (run --upload first)");
    } else {
      const creativeId = await createCreative(job, videoId);
      state.creatives[job.name] = {
        id: creativeId,
        videoId,
        createdAt: new Date().toISOString(),
      };
      saveState(state);
      createdCreatives++;
      console.log(`   creative ${creativeId}`);

      if (doAds) {
        const adId = await createPausedAd(job.name, creativeId);
        state.ads[job.name] = {
          id: adId,
          creativeId,
          adsetId,
          status: "PAUSED",
          createdAt: new Date().toISOString(),
        };
        saveState(state);
        createdAds++;
        console.log(`   ad ${adId} (PAUSED)`);
      }
    }
  }
}

saveState(state);

console.log(
  `\nDone. uploaded=${uploaded} creatives=${createdCreatives} ads=${createdAds} dry-run=${live ? 0 : skipped}`,
);
if (!live) {
  console.log("Re-run with --live --upload to push videos into the ad account library.");
}

// ── API ──────────────────────────────────────────────────────────────

async function uploadVideo(filePath, name) {
  const buf = readFileSync(filePath);
  const form = new FormData();
  form.append(
    "source",
    new Blob([new Uint8Array(buf)], { type: "video/mp4" }),
    filePath.split("/").pop(),
  );
  form.append("name", name);
  form.append("title", name);

  const url = `${graphVideo}/${adAccount}/advideos?access_token=${encodeURIComponent(token)}`;
  const res = await fetch(url, { method: "POST", body: form });
  const data = await res.json();
  if (!res.ok || !data.id) {
    throw new Error(`video upload failed: ${JSON.stringify(data).slice(0, 400)}`);
  }
  return String(data.id);
}

async function waitUntilReady(videoId) {
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    const data = await graphGet(`${videoId}`, "status");
    const status = data?.status?.video_status || data?.status;
    if (status === "ready" || status === "READY") return;
    if (status === "error" || status === "ERROR") {
      throw new Error(`video ${videoId} failed encoding`);
    }
    await sleep(3000);
  }
  console.warn(`   warn  video ${videoId} still encoding — creative create may 400`);
}

async function createCreative(job, videoId) {
  const story = { page_id: pageId };
  if (igUserId) story.instagram_user_id = igUserId;

  const feed = structuredClone(job.pagePost.asset_feed_spec);
  feed.videos = [{ video_id: videoId }];

  const body = new URLSearchParams();
  body.set("name", job.name);
  body.set("object_story_spec", JSON.stringify(story));
  body.set("asset_feed_spec", JSON.stringify(feed));
  body.set("access_token", token);

  const res = await fetch(`${graph}/${adAccount}/adcreatives`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const data = await res.json();
  if (!res.ok || !data.id) {
    throw new Error(`creative failed: ${JSON.stringify(data).slice(0, 400)}`);
  }
  return String(data.id);
}

async function createPausedAd(name, creativeId) {
  const body = new URLSearchParams();
  body.set("name", name);
  body.set("adset_id", adsetId);
  body.set("creative", JSON.stringify({ creative_id: creativeId }));
  body.set("status", "PAUSED");
  body.set("access_token", token);

  const res = await fetch(`${graph}/${adAccount}/ads`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const data = await res.json();
  if (!res.ok || !data.id) {
    throw new Error(`ad failed: ${JSON.stringify(data).slice(0, 400)}`);
  }
  return String(data.id);
}

async function graphGet(id, fields) {
  const url = `${graph}/${id}?fields=${encodeURIComponent(fields)}&access_token=${encodeURIComponent(token)}`;
  const res = await fetch(url);
  return res.json();
}

function fileSize(p) {
  return readFileSync(p).length;
}

function saveState(s) {
  mkdirSync(outDir, { recursive: true });
  s.updatedAt = new Date().toISOString();
  writeFileSync(statePath, JSON.stringify(s, null, 2) + "\n");
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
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
