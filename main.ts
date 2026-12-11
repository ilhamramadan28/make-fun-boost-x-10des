// Boost X 10 Des — hand the house our list of quote posts.
//
// The house scores the posts itself through FxTwitter, reading
// POSTS.json from this repository. This program only mirrors that
// file into the grading output folder, byte for byte, so both
// grader runs see the same list. No network, no secrets.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const workDir = process.cwd();
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const listPath = join(workDir, "POSTS.json");

function isPostAddress(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(value)
  );
}

const raw = readFileSync(listPath, "utf8");
const parsed = JSON.parse(raw) as { posts?: unknown };
const posts = parsed.posts;

// The house refuses lists outside 1 to 4 entries, so fail loudly
// here instead of shipping a bad list.
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must list 1 to 4 post addresses");
}
if (!posts.every(isPostAddress)) {
  throw new Error("POSTS.json holds an entry that is not an X post address");
}

// One account per person: every post must come from the same handle.
const owners = new Set(posts.map((p) => p.split("/")[3]));
if (owners.size !== 1) {
  throw new Error("all posts in POSTS.json must come from one X account");
}

mkdirSync(outDir, { recursive: true });
// Byte-for-byte mirror: the house compares this output with the
// repository copy, so never reformat or rewrite the list here.
copyFileSync(listPath, join(outDir, "POSTS.json"));
