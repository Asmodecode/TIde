#!/usr/bin/env node
// Publishes TIde's own extensions (../extensions/) straight into the bucket, with the Cloudflare login that
// wrangler has, so no GitHub token is involved. Only a version newer than the listed one is uploaded.
//
//   node server/publish-own.mjs [--registry https://...]
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { packTideex } from "../src/tideex.ts";
import { describe, newer } from "./src/worker.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const registry = process.argv[3] ?? "https://tide-extensions.xsamuraicoder.workers.dev";
const OWNER = "XSamuraiCoder";
const temp = mkdtempSync(join(tmpdir(), "tide-publish-"));
const put = (key, bytes) => {
  const file = join(temp, "object");
  writeFileSync(file, bytes);
  execFileSync("npx", ["--yes", "wrangler@4", "r2", "object", "put", `tide-extensions/${key}`, "--file", file, "--remote"], { cwd: here, stdio: ["ignore", "ignore", "inherit"] });
};
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.name.startsWith(".") || e.isSymbolicLink() ? [] : e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);

const listed = (await (await fetch(`${registry}/index.json`)).json()).extensions;
const root = join(here, "..", "extensions");
let changed = 0;
for (const folder of readdirSync(root).sort()) {
  const dir = join(root, folder);
  const files = walk(dir).sort().map((p) => ({ path: relative(dir, p).split(sep).join("/"), bytes: new Uint8Array(readFileSync(p)) }));
  const bytes = await packTideex(files);
  const entry = await describe(bytes, OWNER, true);
  const old = listed.find((e) => e.id === entry.id);
  if (old && !newer(entry.version, old.version)) continue;
  console.log(`Uploading ${entry.file}`);
  put(`owner/${entry.id}`, OWNER);
  put(`public/${entry.file}`, bytes);
  const picture = files.find((f) => entry.icon && f.path === "icon.png");
  if (picture) put(`public/${entry.icon}`, picture.bytes);
  if (old) listed.splice(listed.indexOf(old), 1);
  listed.push(entry);
  changed++;
}
// The list goes up last, so it never names a file that isn't there yet.
if (changed) put("public/index.json", JSON.stringify({ format: 1, extensions: listed.sort((a, b) => a.name.localeCompare(b.name)) }));
rmSync(temp, { recursive: true, force: true });
console.log(changed ? `Published ${changed}.` : "Nothing newer to publish.");
