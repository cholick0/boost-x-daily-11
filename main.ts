// Boost X daily entry for the 11 December 2026 make.fun bounty.
//
// The actual entry is the list of X post URLs in POSTS.json next to this
// file. This program's only job is to hand that file to the grader
// unchanged: read it, sanity-check its shape, and write the exact same
// bytes into the output folder, then exit 0.
//
// Locations can be overridden for local runs:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Node 22 standard library only. No network access, no clock reads, so
// repeated runs over the same input always produce identical output.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const programDir = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? programDir;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const sourcePath = join(botDir, 'POSTS.json');
const targetPath = join(outputDir, 'POSTS.json');

function fail(message: string): never {
  console.error(`boost-x-daily-11: ${message}`);
  process.exit(1);
}

let raw: Buffer;
try {
  raw = readFileSync(sourcePath);
} catch (err) {
  fail(`cannot read ${sourcePath}: ${(err as Error).message}`);
}

if (raw.length === 0) {
  fail('POSTS.json is empty');
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw.toString('utf8'));
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
  fail('POSTS.json must be a JSON object');
}

const posts = (parsed as Record<string, unknown>).posts;
if (!Array.isArray(posts)) {
  fail('POSTS.json must contain a "posts" array');
}
// An empty list is a legitimate state before any post URLs are added,
// so it passes validation like any other well-formed list.
if (posts.length > 4) {
  fail(`"posts" holds ${posts.length} entries; at most 4 are allowed`);
}

// A valid entry is the address of one X post, for example
// https://x.com/somehandle/status/1234567890. Handles run 1-15
// characters of letters, digits, or underscores; a trailing slash or a
// query/fragment suffix after the numeric status id is tolerated.
const statusUrl =
  /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d+)\/?(?:[?#]\S*)?$/;

const seenUrls = new Set<string>();
const seenStatusIds = new Set<string>();
for (const [index, item] of posts.entries()) {
  if (typeof item !== 'string') {
    fail(`posts[${index}] must be a string, got ${typeof item}`);
  }
  if (item !== item.trim()) {
    fail(`posts[${index}] has leading or trailing whitespace`);
  }
  const match = statusUrl.exec(item);
  if (match === null) {
    fail(`posts[${index}] is not an X status URL: ${item}`);
  }
  if (seenUrls.has(item)) {
    fail(`posts[${index}] duplicates an earlier entry: ${item}`);
  }
  seenUrls.add(item);
  // The same post reached through x.com and twitter.com is still the
  // same post, so reject repeated status ids as well.
  const statusId = match[2];
  if (seenStatusIds.has(statusId)) {
    fail(`posts[${index}] repeats status id ${statusId}`);
  }
  seenStatusIds.add(statusId);
}

// Create the output folder only when it is missing. An existing folder
// is left exactly as it is; nothing here ever clears or recreates it.
if (!existsSync(outputDir)) {
  try {
    mkdirSync(outputDir, { recursive: true });
  } catch (err) {
    fail(`cannot create output folder ${outputDir}: ${(err as Error).message}`);
  }
}

try {
  writeFileSync(targetPath, raw);
} catch (err) {
  fail(`cannot write ${targetPath}: ${(err as Error).message}`);
}

// Read the copy back and confirm it matches the source byte for byte
// before reporting success, so a short write cannot slip through.
let written: Buffer;
try {
  written = readFileSync(targetPath);
} catch (err) {
  fail(`cannot re-read ${targetPath}: ${(err as Error).message}`);
}
if (!written.equals(raw)) {
  fail(`${targetPath} does not match the source POSTS.json`);
}

process.exit(0);
