// node --test server/test/*.test.mjs   (Node 24: it reads the TypeScript itself)
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import worker from "../src/worker.ts";
import { packTideex } from "../../src/tideex.ts";

/** R2, in memory. */
function bucket() {
  const store = new Map();
  const bytes = (v) => (typeof v === "string" ? new TextEncoder().encode(v) : new Uint8Array(v));
  return {
    async get(k) { const o = store.get(k); return o && { arrayBuffer: async () => o.body.slice().buffer, text: async () => new TextDecoder().decode(o.body), customMetadata: o.meta }; },
    async put(k, v, o) { if (o?.onlyIf?.get("if-none-match") === "*" && store.has(k)) return null; store.set(k, { body: bytes(v), meta: o?.customMetadata }); return {}; },
    async delete(k) { store.delete(k); },
    async list({ prefix }) { return { truncated: false, objects: [...store].filter(([k]) => k.startsWith(prefix)).map(([key, o]) => ({ key, customMetadata: o.meta })) }; },
  };
}
// The token is "github_pat_<username>", for the tests.
globalThis.fetch = async (_url, init) => {
  const login = init.headers.authorization.slice(7).replace("github_pat_", "");
  return login === "bad" ? new Response("", { status: 401 }) : Response.json({ login });
};

const KEY = "k".repeat(64);
const env = () => ({ BUCKET: bucket(), ADMIN: "boss", ADMIN_KEY: KEY });
const call = async (e, method, path, who, body) => {
  const res = await worker.fetch(new Request(`https://r.test${path}`, { method, body, headers: who ? { authorization: who === "key" ? `Admin ${KEY}` : /^(gho_|Admin )/.test(who) ? (who.startsWith("Admin") ? who : `Bearer ${who}`) : `Bearer github_pat_${who}` } : {} }), e);
  const text = await res.text();
  return { status: res.status, body: res.headers.get("content-type") === "application/json" ? JSON.parse(text) : text };
};
/** Approves what's waiting under that name now, as the admin who has looked at it. */
const approve = async (e, file) => {
  const seen = await worker.fetch(new Request(`https://r.test/pending/${file}`, { headers: { authorization: `Admin ${KEY}` } }), e);
  const hash = createHash("sha256").update(new Uint8Array(await seen.arrayBuffer())).digest("hex");
  return call(e, "POST", `/approve/${file}?sha256=${hash}`, "key");
};
const pack = (extra = {}, files = []) => packTideex([...files, { path: "extension.json", bytes: new TextEncoder().encode(JSON.stringify({ name: "Mine", id: "ada.mine", version: "1.0.0", author: "Ada", description: "A theme.", ...extra })) }]);

test("an upload is listed only after the admin approves it", async () => {
  const e = env();
  assert.equal((await call(e, "POST", "/publish", "ada", await pack())).status, 202);
  assert.deepEqual((await call(e, "GET", "/index.json")).body.extensions, []);
  assert.equal((await call(e, "GET", "/ada.mine-1.0.0.TIdeex")).status, 404);
  assert.equal((await call(e, "POST", "/approve/ada.mine-1.0.0.TIdeex", "ada")).status, 403);
  assert.equal((await call(e, "GET", "/pending", "key")).body.waiting.length, 1);
  assert.equal((await approve(e, "ada.mine-1.0.0.TIdeex")).status, 200);
  assert.equal((await call(e, "GET", "/index.json")).body.extensions[0].publisher, "ada");
  assert.equal((await call(e, "GET", "/ada.mine-1.0.0.TIdeex")).status, 200);
});
test("an id belongs to its publisher, and updates need a higher version", async () => {
  const e = env();
  await call(e, "POST", "/publish", "ada", await pack());
  await approve(e, "ada.mine-1.0.0.TIdeex");
  assert.equal((await call(e, "POST", "/publish", "eve", await pack({ version: "2.0.0" }))).status, 403);
  assert.equal((await call(e, "POST", "/publish", "ada", await pack())).status, 409);
  assert.equal((await call(e, "DELETE", "/extensions/ada.mine", "eve")).status, 403);
  assert.equal((await call(e, "DELETE", "/extensions/ada.mine", "ada")).status, 200);
});
test("bad uploads are refused", async () => {
  const e = env();
  assert.equal((await call(e, "POST", "/publish", undefined, await pack())).status, 401);
  assert.equal((await call(e, "POST", "/publish", "bad", await pack())).status, 401);
  assert.equal((await call(e, "POST", "/publish", "ada", "not a zip")).status, 400);
  assert.equal((await call(e, "POST", "/publish", "ada", await pack({ id: "../x" }))).status, 400);
  assert.equal((await call(e, "POST", "/publish", "ada", await pack({ id: "tide.fake" }))).status, 403);
  assert.equal((await call(e, "POST", "/publish", "ada", new Uint8Array(3 * 1024 * 1024))).status, 413);
  for (let i = 0; i < 5; i++) assert.equal((await call(e, "POST", "/publish", "ada", await pack({ id: `ada.n${i}` }))).status, 202);
  assert.equal((await call(e, "POST", "/publish", "ada", await pack({ id: "ada.more" }))).status, 429);
});
test("an icon.png is served once approved, and has to be a PNG", async () => {
  const e = env();
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal((await call(e, "POST", "/publish", "ada", await pack({}, [{ path: "icon.png", bytes: new TextEncoder().encode("<svg/>") }]))).status, 400);
  await call(e, "POST", "/publish", "ada", await pack({}, [{ path: "icon.png", bytes: png }]));
  await approve(e, "ada.mine-1.0.0.TIdeex");
  const res = await worker.fetch(new Request("https://r.test/icons/ada.mine.png"), e);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "image/png");
});

test("no GitHub token is the admin, not even the admin's own", async () => {
  const e = env();
  await call(e, "POST", "/publish", "ada", await pack());
  for (const who of [undefined, "boss", "gho_boss", `Admin ${"x".repeat(64)}`])
    assert.equal((await call(e, "GET", "/pending", who)).status, 403, String(who));
  assert.equal((await call({ ...e, ADMIN_KEY: undefined }, "GET", "/pending", "key")).status, 403);
  assert.equal((await call(e, "POST", "/publish", "gho_ada", await pack({ id: "ada.other" }))).status, 401);
});
test("only the bytes that were reviewed can be published", async () => {
  const e = env();
  await call(e, "POST", "/publish", "ada", await pack());
  const reviewed = createHash("sha256").update(new Uint8Array(await (await worker.fetch(new Request("https://r.test/pending/ada.mine-1.0.0.TIdeex", { headers: { authorization: `Admin ${KEY}` } }), e)).arrayBuffer())).digest("hex");
  await call(e, "POST", "/publish", "ada", await pack({ description: "Swapped." }));
  assert.equal((await call(e, "POST", `/approve/ada.mine-1.0.0.TIdeex?sha256=${reviewed}`, "key")).status, 409);
  assert.equal((await call(e, "POST", "/approve/ada.mine-1.0.0.TIdeex", "key")).status, 409);
  assert.deepEqual((await call(e, "GET", "/index.json")).body.extensions, []);
});
test("two files by one name, and local ids, are refused", async () => {
  const e = env(), empty = new Uint8Array();
  assert.equal((await call(e, "POST", "/publish", "ada", await pack({}, [{ path: "Main.js", bytes: empty }, { path: "main.js", bytes: empty }]))).status, 400);
  assert.equal((await call(e, "POST", "/publish", "ada", await pack({ id: "local.admin" }))).status, 400);
});
test("another admin has a key of their own, which can be taken away", async () => {
  const e = { ...env(), ADMIN_KEY_SAM: "s".repeat(64), ADMIN_KEY_SHORT: "abc" };
  assert.equal((await call(e, "GET", "/pending", `Admin ${"s".repeat(64)}`)).status, 200);
  assert.equal((await call(e, "GET", "/pending", "key")).status, 200);
  assert.equal((await call(e, "GET", "/pending", "Admin abc")).status, 403);
  delete e.ADMIN_KEY_SAM;
  assert.equal((await call(e, "GET", "/pending", `Admin ${"s".repeat(64)}`)).status, 403);
});
test("platforms is listed, and has to name real ones", async () => {
  const e = env();
  assert.equal((await call(e, "POST", "/publish", "ada", await pack({ platforms: ["phone"] }))).status, 400);
  assert.equal((await call(e, "POST", "/publish", "ada", await pack({ platforms: "web" }))).status, 400);
  await call(e, "POST", "/publish", "ada", await pack({ platforms: ["web"] }));
  await approve(e, "ada.mine-1.0.0.TIdeex");
  assert.deepEqual((await call(e, "GET", "/index.json")).body.extensions[0].platforms, ["web"]);
});
test("either admin can publish any id, but a default extension needs the main key", async () => {
  const e = { ...env(), ADMIN: "boss, Sam", ADMIN_KEY_SAM: "s".repeat(64) };
  const sam = `Admin ${"s".repeat(64)}`;
  const web = () => pack({ id: "tide.webtools", author: "TIde" });
  assert.equal((await call(e, "POST", "/publish", "eve", await web())).status, 403);
  assert.equal((await call(e, "POST", "/publish", "sam", await pack({ id: "tide.other" }))).status, 202);
  assert.equal((await call(e, "POST", "/publish", "sam", await web())).status, 202);
  const seen = await worker.fetch(new Request("https://r.test/pending/tide.webtools-1.0.0.TIdeex", { headers: { authorization: sam } }), e);
  const hash = createHash("sha256").update(new Uint8Array(await seen.arrayBuffer())).digest("hex");
  assert.equal((await call(e, "POST", `/approve/tide.webtools-1.0.0.TIdeex?sha256=${hash}`, sam)).status, 403);
  assert.equal((await approve(e, "tide.webtools-1.0.0.TIdeex")).status, 200);
  assert.equal((await call(e, "DELETE", "/extensions/tide.webtools", sam)).status, 403);
  assert.equal((await call(e, "DELETE", "/extensions/tide.webtools", "key")).status, 200);
});
test("assets are served, and only from their own folder", async () => {
  const e = env();
  await e.BUCKET.put("public/assets/webtools/bzImage", "kernel");
  await e.BUCKET.put("pending/secret", "no");
  assert.equal((await call(e, "GET", "/assets/webtools/bzImage")).body, "kernel");
  assert.equal((await call(e, "HEAD", "/assets/webtools/bzImage")).status, 200);
  assert.equal((await call(e, "HEAD", "/assets/webtools/none")).status, 404);
  assert.equal((await call(e, "GET", "/assets/webtools/..%2F..%2Fpending%2Fsecret")).status, 404);
});
test("the tick comes from the publisher's account, not from anything uploaded", async () => {
  const e = { ...env(), VERIFIED: "Ada" };
  for (const [who, id] of [["ada", "ada.mine"], ["eve", "eve.mine"]]) {
    await call(e, "POST", "/publish", who, await pack({ id, author: "XSamurai", verified: true }));
    await approve(e, `${id}-1.0.0.TIdeex`);
  }
  const list = (await call(e, "GET", "/index.json")).body.extensions;
  assert.deepEqual(Object.fromEntries(list.map((x) => [x.id, x.verified])), { "ada.mine": true, "eve.mine": false });
});
test("the cli.mjs packed in new extensions makes a package the registry accepts", async () => {
  const { mkdtempSync, copyFileSync, writeFileSync, readFileSync, rmSync } = await import("node:fs");
  const { execFileSync } = await import("node:child_process");
  const { tmpdir } = await import("node:os");
  const { describe } = await import("../src/worker.ts");
  const dir = mkdtempSync(`${tmpdir()}/tide-cli-`);
  copyFileSync(new URL("../../src/extension-cli.mjs", import.meta.url), `${dir}/cli.mjs`);
  writeFileSync(`${dir}/extension.json`, JSON.stringify({ name: "Mine", id: "ada.mine", version: "1.0.0", author: "Ada", description: "A thing.", main: "main.js" }));
  writeFileSync(`${dir}/main.js`, "export function activate() {}\n".repeat(20));
  writeFileSync(`${dir}/.secret`, "no");
  execFileSync(process.execPath, [`${dir}/cli.mjs`, "pack"]);
  const bytes = new Uint8Array(readFileSync(`${dir}/ada.mine-1.0.0.TIdeex`));
  const { unpackTideex } = await import("../../src/tideex.ts");
  assert.deepEqual((await unpackTideex(bytes)).map((f) => f.path).sort(), ["cli.mjs", "extension.json", "main.js"]);
  assert.equal((await describe(bytes, "ada", false)).id, "ada.mine");
  rmSync(dir, { recursive: true, force: true });
});

test("pre-release versions", async () => {
  const { newer } = await import("../src/worker.ts");
  assert.ok(newer("0.1.0", "0.1.0-beta"));
  assert.ok(newer("0.1.0-beta", "0.1.0-alpha"));
  assert.ok(newer("0.1.0-beta.2", "0.1.0-beta"));
  assert.ok(newer("0.2.0-beta", "0.1.0"));
  assert.ok(!newer("0.1.0-beta", "0.1.0"));
  assert.ok(!newer("0.1.0-beta", "0.1.0-beta"));
});
