import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PACK_ROOT = path.resolve(__dirname, "..");
const LOCK_PATH = path.join(PACK_ROOT, "modlist.lock.json");
const OVERRIDES_DIR = path.join(PACK_ROOT, "overrides");
const OUT_ZIP = path.join(PACK_ROOT, "Ash-and-Arcana-3.0.0.zip");

// Remove old .mrpack so there is no confusion about which file to drag into PCL2
const oldMrpack = path.join(PACK_ROOT, "Ash-and-Arcana-3.0.0.mrpack");
if (fs.existsSync(oldMrpack)) fs.unlinkSync(oldMrpack);

const lockData = JSON.parse(fs.readFileSync(LOCK_PATH, "utf8"));

// 1. Standard CurseForge / PCL2 / HMCL offline manifest.json (files=[] means zero remote downloads!)
const manifest = {
  minecraft: {
    version: lockData.mc_version,
    modLoaders: [
      {
        id: `forge-${lockData.forge_version}`,
        primary: true,
      },
    ],
  },
  manifestType: "minecraftModpack",
  manifestVersion: 1,
  name: "灰烬与奥术 Ash and Arcana",
  version: "3.0.0",
  author: "AshAndArcana",
  files: [],
  overrides: "overrides",
};

const manifestStr = JSON.stringify(manifest, null, 2);
fs.writeFileSync(path.join(PACK_ROOT, "manifest.json"), manifestStr, "utf8");

// Generate modlist.html for completeness
const modJars = fs.readdirSync(path.join(OVERRIDES_DIR, "mods")).filter((f) => f.endsWith(".jar")).sort();
const modlistHtml = [
  "<ul>",
  ...modJars.map((j) => `  <li>${j.replace(/\.jar$/i, "")}</li>`),
  "</ul>",
  "",
].join("\n");

// Fast table-driven CRC32
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function walkDir(dir, baseDir = dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walkDir(full, baseDir, acc);
    } else if (ent.isFile()) {
      const rel = path.relative(baseDir, full).split(path.sep).join("/");
      acc.push({ fullPath: full, zipPath: `overrides/${rel}` });
    }
  }
  return acc;
}

const overrideFiles = walkDir(OVERRIDES_DIR);

// Stream-write standard PKZIP archive directly to disk (low RAM, <2s for ~225MB)
const fd = fs.openSync(OUT_ZIP, "w");
const cdParts = [];
let offset = 0;
let entryCount = 0;

function writeZipEntry(zipPath, rawData, forceStore = false) {
  if (zipPath.includes("\\") || zipPath.startsWith("/") || zipPath.includes("..")) {
    throw new Error(`Illegal ZIP entry path: ${zipPath}`);
  }
  const nameBuf = Buffer.from(zipPath, "utf8");
  const uncompSize = rawData.length;
  const crc = crc32(rawData);

  let compData = rawData;
  let method = 0;
  if (!forceStore && uncompSize > 0) {
    const deflated = zlib.deflateRawSync(rawData, { level: 6 });
    if (deflated.length < uncompSize) {
      compData = deflated;
      method = 8;
    }
  }

  const flags = 0x0800; // UTF-8 filename bit

  const lh = Buffer.alloc(30);
  lh.writeUInt32LE(0x04034b50, 0);
  lh.writeUInt16LE(20, 4);
  lh.writeUInt16LE(flags, 6);
  lh.writeUInt16LE(method, 8);
  lh.writeUInt16LE(0, 10);
  lh.writeUInt16LE(0x5821, 12);
  lh.writeUInt32LE(crc, 14);
  lh.writeUInt32LE(compData.length, 18);
  lh.writeUInt32LE(uncompSize, 22);
  lh.writeUInt16LE(nameBuf.length, 26);
  lh.writeUInt16LE(0, 28);

  fs.writeSync(fd, lh);
  fs.writeSync(fd, nameBuf);
  fs.writeSync(fd, compData);

  const cd = Buffer.alloc(46);
  cd.writeUInt32LE(0x02014b50, 0);
  cd.writeUInt16LE(20, 4);
  cd.writeUInt16LE(20, 6);
  cd.writeUInt16LE(flags, 8);
  cd.writeUInt16LE(method, 10);
  cd.writeUInt16LE(0, 12);
  cd.writeUInt16LE(0x5821, 14);
  cd.writeUInt32LE(crc, 16);
  cd.writeUInt32LE(compData.length, 20);
  cd.writeUInt32LE(uncompSize, 24);
  cd.writeUInt16LE(nameBuf.length, 28);
  cd.writeUInt16LE(0, 30);
  cd.writeUInt16LE(0, 32);
  cd.writeUInt16LE(0, 34);
  cd.writeUInt16LE(0, 36);
  cd.writeUInt32LE(0, 38);
  cd.writeUInt32LE(offset, 42);

  cdParts.push(cd, nameBuf);
  offset += 30 + nameBuf.length + compData.length;
  entryCount++;
}

writeZipEntry("manifest.json", Buffer.from(manifestStr, "utf8"), false);
writeZipEntry("modlist.html", Buffer.from(modlistHtml, "utf8"), false);

for (const f of overrideFiles) {
  const isCompressedBin = /\.(jar|zip|png)$/i.test(f.fullPath);
  const data = fs.readFileSync(f.fullPath);
  writeZipEntry(f.zipPath, data, isCompressedBin);
}

const cdBuf = Buffer.concat(cdParts);
fs.writeSync(fd, cdBuf);

const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50, 0);
eocd.writeUInt16LE(0, 4);
eocd.writeUInt16LE(0, 6);
eocd.writeUInt16LE(entryCount, 8);
eocd.writeUInt16LE(entryCount, 10);
eocd.writeUInt32LE(cdBuf.length, 12);
eocd.writeUInt32LE(offset, 16);
eocd.writeUInt16LE(0, 20);
fs.writeSync(fd, eocd);
fs.closeSync(fd);

const finalStat = fs.statSync(OUT_ZIP);
console.log(`Built full offline ZIP modpack: ${OUT_ZIP}`);
console.log(`  - Minecraft ${lockData.mc_version} / forge-${lockData.forge_version}`);
console.log(`  - Bundled Mods in overrides/mods: ${modJars.length} JARs (0 online downloads required!)`);
console.log(`  - Total ZIP entries: ${entryCount}`);
console.log(`  - Final ZIP size: ${(finalStat.size / 1024 / 1024).toFixed(2)} MB`);
