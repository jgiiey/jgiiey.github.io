// Reads the follower count of each page and writes followers.json.
// Each page's access key is a repository secret. Nothing that identifies a page is written or logged.
import { readFile, writeFile } from "node:fs/promises";

const FILE = "followers.json";
const keys = [process.env.PAGE_1_KEY, process.env.PAGE_2_KEY, process.env.PAGE_3_KEY].map(k => (k || "").trim());

let old = { counts: [null, null, null] };
try { old = JSON.parse(await readFile(FILE, "utf8")); } catch { /* first run */ }

const read = async (key, i) => {
  if (!key) { console.log(`Page ${i + 1}: no key saved yet`); return null; }
  try {
    const r = await fetch("https://graph.facebook.com/v24.0/me?fields=followers_count", { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20000) });
    const d = await r.json();
    if (Number.isInteger(d.followers_count) && d.followers_count > 0) { console.log(`Page ${i + 1}: ok`); return d.followers_count; }
    console.log(`Page ${i + 1}: failed, status ${r.status}, Facebook error code ${Number(d.error?.code) || "none"}`);
  } catch (e) { console.log(`Page ${i + 1}: failed, ${e.name}`); }
  return null;
};

const now = await Promise.all(keys.map(read));
if (now.some(n => n !== null)) {
  // a page that could not be read keeps its last known number
  await writeFile(FILE, JSON.stringify({ counts: now.map((n, i) => n ?? old.counts?.[i] ?? null), updated: new Date().toISOString() }) + "\n");
}
// Report a broken key once a day, or straight away when run by hand, so it doesn't send an email every hour
const broken = keys.some((k, i) => k && now[i] === null);
if (broken && (process.env.GITHUB_EVENT_NAME === "workflow_dispatch" || new Date().getUTCHours() === 1)) await writeFile("broken", "");
