#!/usr/bin/env node
// Packs and publishes the TIde extension in this folder. Needs Node 18 or newer, and nothing else.
//
//   node cli.mjs pack       makes <id>-<version>.TIdeex, to share or install by hand
//   node cli.mjs publish    sends it to TIde's extension registry, where it's listed once an admin approves it
//
// publish needs a fine-grained GitHub token with no permissions (github.com → Settings → Developer settings):
// it only shows who you are. Set it as TIDE_TOKEN, or paste it when asked. It isn't written anywhere.
// Everything in this folder, apart from hidden files, node_modules and .TIdeex files, becomes public.

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";

const REGISTRY = process.env.TIDE_REGISTRY ?? "https://tide-extensions.xsamuraicoder.workers.dev";
const folder = dirname(fileURLToPath(import.meta.url));

const stop = (message) => { console.error(message); process.exit(1); };

function ask(question, secret = false) {
  if (!process.stdin.isTTY) stop(`${question.trim()} (run this in a terminal, or set it in extension.json or TIDE_TOKEN)`);
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  return new Promise((resolve) => {
    rl.question(question, (answer) => { rl.close(); if (secret) process.stdout.write("\n"); resolve(answer.trim()); });
    if (secret) rl._writeToOutput = () => {};
  });
}

/** extension.json, asking for what publishing needs and adding it to the file. */
async function manifest() {
  const file = join(folder, "extension.json");
  let text = readFileSync(file, "utf8");
  let m;
  try { m = JSON.parse(text); } catch { stop("extension.json isn't valid JSON."); }
  const slug = String(m.name ?? "").trim().toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^[-.]+|[-.]+$/g, "");
  const wanted = { name: "Name", author: "Author (shown with your extension)", description: "What does it do, in a sentence?", id: "Id (it never changes)", version: "Version" };
  let changed = false;
  for (const [key, label] of Object.entries(wanted)) {
    if (typeof m[key] === "string" && m[key].trim()) continue;
    const suggested = key === "id" ? slug : key === "version" ? "1.0.0" : "";
    m[key] = (await ask(`${label}${suggested ? ` [${suggested}]` : ""}: `)) || suggested;
    if (!m[key]) stop(`"${key}" is needed.`);
    changed = true;
  }
  if (changed) writeFileSync(file, `${JSON.stringify(m, null, 2)}\n`);
  return m;
}

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.name.startsWith(".") || e.name === "node_modules" || e.name.endsWith(".TIdeex") || e.isSymbolicLink() ? []
    : e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);

const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = (bytes) => { let c = 0xffffffff; for (const b of bytes) c = table[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

/** A .TIdeex: a zip of the folder, with the comment "TIdeex 1". */
function pack() {
  const locals = [], centrals = [];
  let offset = 0;
  const record = (size, fields) => {
    const b = Buffer.alloc(size);
    let at = 0;
    for (const [bytes, value] of fields) at = bytes === 2 ? b.writeUInt16LE(value, at) : b.writeUInt32LE(value, at);
    return b;
  };
  for (const path of walk(folder).sort()) {
    const name = Buffer.from(relative(folder, path).split(sep).join("/"));
    const bytes = readFileSync(path);
    const packed = deflateRawSync(bytes);
    const store = packed.length >= bytes.length;
    const data = store ? bytes : packed;
    const common = [[2, 20], [2, 0x800], [2, store ? 0 : 8], [2, 0], [2, 0x21], [4, crc32(bytes)], [4, data.length], [4, bytes.length], [2, name.length], [2, 0]];
    const local = record(30, [[4, 0x04034b50], ...common]);
    centrals.push(record(46, [[4, 0x02014b50], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]), name);
    locals.push(local, name, data);
    offset += local.length + name.length + data.length;
  }
  const directory = Buffer.concat(centrals), comment = Buffer.from("TIdeex 1"), count = centrals.length / 2;
  const end = record(22, [[4, 0x06054b50], [2, 0], [2, 0], [2, count], [2, count], [4, directory.length], [4, offset], [2, comment.length]]);
  return Buffer.concat([...locals, directory, end, comment]);
}

const command = process.argv[2];
if (command !== "pack" && command !== "publish") stop("Usage: node cli.mjs pack | publish");
const m = await manifest();
const bytes = pack();
if (command === "pack") {
  const out = join(folder, `${m.id}-${m.version}.TIdeex`);
  writeFileSync(out, bytes);
  console.log(`Made ${out}`);
} else {
  const token = process.env.TIDE_TOKEN?.trim() || (await ask("GitHub token (github_pat_…, not shown): ", true));
  if (!token) stop("A token is needed.");
  const res = await fetch(`${REGISTRY}/publish`, { method: "POST", headers: { authorization: `Bearer ${token}` }, body: bytes });
  const answer = await res.json().catch(() => ({}));
  if (!res.ok) stop(answer.error ?? `The registry answered ${res.status}.`);
  console.log(`${m.name} ${m.version} was sent: ${answer.status}.`);
}
