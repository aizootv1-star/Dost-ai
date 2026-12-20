#!/usr/bin/env node
// Factory render queue — simple JSON file queue.
// Usage:
//   node queue.mjs add <channelSlug> <projectDir>
//   node queue.mjs list
//   node queue.mjs next          (claims the oldest queued job -> status "rendering")
//   node queue.mjs done <id>
// Queue file: render-queue.json next to this script (cwd-independent).
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const QUEUE_FILE = join(HERE, "render-queue.json");
const CHANNELS_DIR = join(HERE, "..", "channels");

function load() {
  if (!existsSync(QUEUE_FILE)) return { version: 1, updatedAt: null, items: [] };
  const data = JSON.parse(readFileSync(QUEUE_FILE, "utf8"));
  if (!Array.isArray(data.items)) data.items = [];
  return data;
}
function save(data) {
  data.updatedAt = new Date().toISOString();
  writeFileSync(QUEUE_FILE, JSON.stringify(data, null, 2) + "\n");
}
function fail(msg) { console.error("Error: " + msg); process.exit(1); }

const [cmd, a, b] = process.argv.slice(2);
const data = load();

if (cmd === "add") {
  if (!a || !b) fail("usage: node queue.mjs add <channelSlug> <projectDir>");
  if (!existsSync(join(CHANNELS_DIR, a, "brand.json")))
    fail(`unknown channel "${a}" — no channels/${a}/brand.json`);
  const projectDir = resolve(b);
  if (!existsSync(projectDir)) fail(`projectDir does not exist: ${projectDir}`);
  const dup = data.items.find(i => i.projectDir === projectDir && i.status !== "done");
  if (dup) fail(`already in queue as ${dup.id} (status: ${dup.status})`);
  const id = "q" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const item = { id, channel: a, projectDir, status: "queued", addedAt: new Date().toISOString(), startedAt: null, completedAt: null };
  data.items.push(item); save(data);
  console.log(`Added ${id}: [${a}] ${projectDir} (position ${data.items.filter(i => i.status === "queued").length})`);
} else if (cmd === "list") {
  if (!data.items.length) { console.log("Queue is empty."); }
  for (const i of data.items)
    console.log(`${i.id}  ${i.status.padEnd(9)}  ${i.channel.padEnd(24)}  ${i.projectDir}  added ${i.addedAt}`);
  const q = data.items.filter(i => i.status === "queued").length;
  console.log(`— ${data.items.length} total, ${q} queued`);
} else if (cmd === "next") {
  const item = data.items.find(i => i.status === "queued");
  if (!item) { console.log("No queued jobs."); process.exit(0); }
  item.status = "rendering"; item.startedAt = new Date().toISOString(); save(data);
  console.log(JSON.stringify(item, null, 2));
} else if (cmd === "done") {
  if (!a) fail("usage: node queue.mjs done <id>");
  const item = data.items.find(i => i.id === a);
  if (!item) fail(`no job with id "${a}"`);
  item.status = "done"; item.completedAt = new Date().toISOString(); save(data);
  console.log(`Done ${item.id}: [${item.channel}] ${item.projectDir}`);
} else {
  console.log("Usage:\n  node queue.mjs add <channelSlug> <projectDir>\n  node queue.mjs list\n  node queue.mjs next\n  node queue.mjs done <id>");
  process.exit(cmd ? 1 : 0);
}
