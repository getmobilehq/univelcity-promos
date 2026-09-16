#!/usr/bin/env node
/**
 * Join course/brand copy packs with the rendered Meta manifest.
 *
 * Usage:
 *   npm run ads:export
 *
 * Writes out/meta/ads-manager/
 *   pack.json       full pack (copy + assets + char counts)
 *   copy.csv        Ads Manager–shaped sheet (Body/Title/Description)
 *   creatives.json  Marketing API asset_feed_spec payloads (no secrets)
 *   COPY.md         human review
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import adCopy from "../src/data/ad-copy.json" with { type: "json" };

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outDir = join(root, "out", "meta", "ads-manager");
const manifestPath = join(root, "out", "meta", "manifest.json");

const limits = adCopy.limits;
const creatives = adCopy.creatives;

const manifest = existsSync(manifestPath)
  ? JSON.parse(readFileSync(manifestPath, "utf8"))
  : { assets: [] };

function len(s) {
  return [...s].length;
}

function check(kind, text) {
  const n = len(text);
  const rec = limits[`${kind}Recommended`];
  const max = limits[`${kind}Max`];
  let status = "ok";
  if (n > max) status = "over-max";
  else if (n > rec) status = "over-recommended";
  return { text, chars: n, recommended: rec, max, status };
}

function utmFor(creativeId, format) {
  return adCopy.utm
    .replaceAll("{{creative}}", creativeId)
    .replaceAll("{{format}}", format);
}

function destinationWithUtm(url, creativeId, format) {
  const tags = utmFor(creativeId, format);
  return url.includes("?") ? `${url}&${tags}` : `${url}?${tags}`;
}

const issues = [];
const packCreatives = [];

for (const [id, spec] of Object.entries(creatives)) {
  const primaryTexts = spec.primaryTexts.map((t) => check("body", t));
  const headlines = spec.headlines.map((t) => check("headline", t));
  const descriptions = spec.descriptions.map((t) => check("description", t));

  for (const item of [...primaryTexts, ...headlines, ...descriptions]) {
    if (item.status === "over-max") {
      issues.push(`${id}: ${item.chars} chars exceeds max ${item.max}: “${item.text}”`);
    }
  }

  const assets = manifest.assets.filter((a) =>
    id === "brand" ? a.creative === "brand" : a.courseId === id,
  );

  packCreatives.push({
    id,
    name: spec.name,
    destination: spec.destination,
    displayLink: adCopy.displayLink,
    cta: spec.cta,
    ctaLabel: spec.ctaLabel,
    primaryTexts,
    headlines,
    descriptions,
    assets: assets.map((a) => ({
      compositionId: a.compositionId,
      format: a.format,
      aspect: a.aspect,
      placements: a.placements,
      file: a.file,
      path: join("out", "meta", a.file),
      bytes: a.bytes,
      sha256_16: a.sha256_16,
      destination: destinationWithUtm(spec.destination, id, a.format),
      urlTags: utmFor(id, a.format),
    })),
  });
}

if (issues.length) {
  console.error("Copy failed validation:\n" + issues.map((i) => `  - ${i}`).join("\n"));
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });

const pack = {
  version: adCopy.version,
  platform: "meta",
  generatedAt: new Date().toISOString(),
  displayLink: adCopy.displayLink,
  limits,
  manifest: existsSync(manifestPath)
    ? { generatedAt: manifest.generatedAt, finishedAt: manifest.finishedAt }
    : null,
  creatives: packCreatives,
};

writeFileSync(join(outDir, "pack.json"), JSON.stringify(pack, null, 2) + "\n");

// CSV: one row per asset × first primary (plus extra columns for variants)
const csvHeaders = [
  "Ad Name",
  "Creative",
  "Format",
  "Aspect",
  "Placements",
  "Video File",
  "Link",
  "Display Link",
  "Call to Action",
  "Body",
  "Title",
  "Description",
  "Body 2",
  "Body 3",
  "Body 4",
  "Body 5",
  "Title 2",
  "Title 3",
  "Title 4",
  "Title 5",
  "Description 2",
  "URL Tags",
];

function csvEscape(value) {
  const s = value == null ? "" : String(value);
  if (/[",\n]/.test(s)) return `"${s.replaceAll('"', '""')}"`;
  return s;
}

const csvRows = [csvHeaders.join(",")];
const apiCreatives = [];

for (const c of packCreatives) {
  const bodies = c.primaryTexts.map((x) => x.text);
  const titles = c.headlines.map((x) => x.text);
  const descs = c.descriptions.map((x) => x.text);
  const assets = c.assets.length
    ? c.assets
    : [
        {
          compositionId: `${c.id}-pending`,
          format: "reel",
          aspect: "9:16",
          placements: [],
          file: "",
          destination: destinationWithUtm(c.destination, c.id, "reel"),
          urlTags: utmFor(c.id, "reel"),
        },
      ];

  for (const asset of assets) {
    const adName = `Univelcity · ${c.name} · ${asset.format}`;
    csvRows.push(
      [
        adName,
        c.id,
        asset.format,
        asset.aspect ?? "",
        (asset.placements ?? []).join("|"),
        asset.file ?? "",
        asset.destination,
        c.displayLink,
        c.cta,
        bodies[0] ?? "",
        titles[0] ?? "",
        descs[0] ?? "",
        bodies[1] ?? "",
        bodies[2] ?? "",
        bodies[3] ?? "",
        bodies[4] ?? "",
        titles[1] ?? "",
        titles[2] ?? "",
        titles[3] ?? "",
        titles[4] ?? "",
        descs[1] ?? "",
        asset.urlTags,
      ]
        .map(csvEscape)
        .join(","),
    );

    apiCreatives.push({
      name: adName,
      creativeId: c.id,
      format: asset.format,
      file: asset.file,
      path: asset.path,
      pagePost: {
        // Filled by publish-meta.mjs from env
        object_story_spec: {
          page_id: "{{META_PAGE_ID}}",
          instagram_user_id: "{{META_INSTAGRAM_USER_ID}}",
        },
        asset_feed_spec: {
          ad_formats: ["SINGLE_VIDEO"],
          videos: [{ video_id: "{{VIDEO_ID}}" }],
          bodies: bodies.map((text) => ({ text })),
          titles: titles.map((text) => ({ text })),
          descriptions: descs.map((text) => ({ text })),
          call_to_action_types: [c.cta],
          link_urls: [
            {
              website_url: c.destination,
              display_url: c.displayLink,
            },
          ],
          url_tags: asset.urlTags,
        },
      },
    });
  }
}

writeFileSync(join(outDir, "copy.csv"), csvRows.join("\n") + "\n");
writeFileSync(
  join(outDir, "creatives.json"),
  JSON.stringify({ generatedAt: pack.generatedAt, creatives: apiCreatives }, null, 2) +
    "\n",
);

const md = [];
md.push("# Ads Manager copy packs");
md.push("");
md.push(`Generated ${pack.generatedAt}`);
md.push("");
md.push(
  "Limits: headline ≤27 recommended / 40 max · primary text ≤125 recommended / 500 max · description ≤27 recommended / 30 max.",
);
md.push("");
md.push("CTA: brand `LEARN_MORE` · courses `SIGN_UP`.");
md.push("");

for (const c of packCreatives) {
  md.push(`## ${c.name}`);
  md.push("");
  md.push(`- Destination: ${c.destination}`);
  md.push(`- CTA: ${c.cta} (${c.ctaLabel})`);
  md.push(`- Assets: ${c.assets.length} rendered file(s)`);
  md.push("");
  md.push("### Primary text");
  c.primaryTexts.forEach((t, i) =>
    md.push(`${i + 1}. (${t.chars}) ${t.text}`),
  );
  md.push("");
  md.push("### Headlines");
  c.headlines.forEach((t, i) => md.push(`${i + 1}. (${t.chars}) ${t.text}`));
  md.push("");
  md.push("### Descriptions");
  c.descriptions.forEach((t, i) => md.push(`${i + 1}. (${t.chars}) ${t.text}`));
  md.push("");
}

writeFileSync(join(outDir, "COPY.md"), md.join("\n"));

console.log(
  `Ads Manager pack: ${packCreatives.length} creatives · ${apiCreatives.length} format rows → out/meta/ads-manager/`,
);
if (!manifest.assets?.length) {
  console.warn("warn  no out/meta/manifest.json — CSV video files are empty until you render.");
}
