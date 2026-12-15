import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PACK_ROOT = path.resolve(__dirname, "..");
const LOCK_PATH = path.join(PACK_ROOT, "modlist.lock.json");
const OVERRIDES = path.join(PACK_ROOT, "overrides");

const HEADERS = { "User-Agent": "AshAndArcana-ModpackBuilder/2.0.0" };
const CONCURRENCY = 6;

function verifyHashes(buf, expectedSha1, expectedSha512) {
  const s1 = crypto.createHash("sha1").update(buf).digest("hex");
  const s512 = crypto.createHash("sha512").update(buf).digest("hex");
  return s1.toLowerCase() === expectedSha1.toLowerCase() && s512.toLowerCase() === expectedSha512.toLowerCase();
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function downloadOne(item, idx, total) {
  const destDir = path.join(OVERRIDES, item.folder);
  fs.mkdirSync(destDir, { recursive: true });
  const destPath = path.join(destDir, item.filename);

  if (fs.existsSync(destPath)) {
    const existing = fs.readFileSync(destPath);
    if (existing.length === item.size && verifyHashes(existing, item.hashes.sha1, item.hashes.sha512)) {
      console.log(`[${idx}/${total}] [CACHED OK] ${item.filename}`);
      return existing.length;
    }
  }

  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(item.url, { headers: HEADERS });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length !== item.size) {
        throw new Error(`Size mismatch: expected ${item.size}, got ${buf.length}`);
      }
      if (!verifyHashes(buf, item.hashes.sha1, item.hashes.sha512)) {
        throw new Error(`SHA1/SHA512 hash mismatch`);
      }
      fs.writeFileSync(destPath, buf);
      console.log(`[${idx}/${total}] [DOWNLOADED OK] ${item.filename} (${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
      return buf.length;
    } catch (err) {
      console.warn(`[${idx}/${total}] [RETRY ${attempt}/4] ${item.filename}: ${err.message}`);
      if (attempt === 4) throw err;
      await sleep(1500 * attempt);
    }
  }
}

async function main() {
  const lock = JSON.parse(fs.readFileSync(LOCK_PATH, "utf8"));
  const items = lock.items;
  const totalBytesExpected = items.reduce((acc, i) => acc + (i.size || 0), 0);
  console.log(`Downloading ${items.length} files (~${(totalBytesExpected / 1024 / 1024).toFixed(1)} MB total) with concurrency=${CONCURRENCY}...`);

  let cursor = 0;
  let downloadedBytes = 0;

  async function worker() {
    while (true) {
      const i = cursor++;
      if (i >= items.length) break;
      const bytes = await downloadOne(items[i], i + 1, items.length);
      downloadedBytes += bytes;
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  const modsFiles = fs.readdirSync(path.join(OVERRIDES, "mods")).filter((f) => f.endsWith(".jar"));
  console.log(`\nAll downloads verified! Total mods in overrides/mods: ${modsFiles.length}; Total size: ${(downloadedBytes / 1024 / 1024).toFixed(1)} MB.`);
}

main().catch((e) => {
  console.error("Download failed:", e);
  process.exit(1);
});
