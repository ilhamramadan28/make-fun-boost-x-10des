// Boost X 10 Des — hand in the list of X posts that quote @makefunai.
//
// The house reads POSTS.json from this repository and scores the posts
// itself through FxTwitter. This program only mirrors that list into the
// grading output folder, byte for byte, so the two grader runs agree.
// It reads nothing from the network and needs no secrets.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const repoRoot = process.cwd();
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const source = join(repoRoot, "POSTS.json");

// The list must name 1 to 4 of our own posts; anything else is refused
// by the house, so fail loudly here instead of shipping a bad list.
const text = readFileSync(source, "utf8");
const data = JSON.parse(text) as { posts?: unknown };
if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  throw new Error("POSTS.json must list 1 to 4 post addresses");
}
for (const address of data.posts) {
  if (typeof address !== "string" || !/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(address)) {
    throw new Error(`not an X post address: ${String(address)}`);
  }
}
// One account per person: every post in the list must come from the
// same X account, or the house refuses the entry.
const handles = (data.posts as string[]).map((a) => a.split("/")[3]);
if (new Set(handles).size !== 1) {
  throw new Error("all posts in POSTS.json must come from one X account");
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "POSTS.json"));
