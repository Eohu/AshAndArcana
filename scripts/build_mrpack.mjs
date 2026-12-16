// LEGACY v2 分发脚本：v3.0 官方分发仅使用 build_full_zip.mjs 生成的离线 zip。
// 本脚本仍会打包 overrides/mods，且 lock 中的 4 个 FTB 依赖来自 CurseForge；
// 按 Modrinth .mrpack 规范这些下载域不被允许，因此不要将其产物当作 v3.0 官方安装包。

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PACK_ROOT = path.resolve(__dirname, "..");
const LOCK_PATH = path.join(PACK_ROOT, "modlist.lock.json");
const OVERRIDES_DIR = path.join(PACK_ROOT, "overrides");
const OUT_MRPACK = path.join(PACK_ROOT, "Ash-and-Arcana-3.0.0.mrpack");

// Copy lockfile from scratch if not yet in project root
const SCRATCH_LOCK = "C:\\Users\\Eohu\\.gemini\\antigravity\\brain\\34dbbc70-aba9-4803-b7b6-056f934bf6dd\\scratch\\resolved_mods.json";
if (!fs.existsSync(LOCK_PATH) && fs.existsSync(SCRATCH_LOCK)) {
  fs.copyFileSync(SCRATCH_LOCK, LOCK_PATH);
}

const lockData = JSON.parse(fs.readFileSync(LOCK_PATH, "utf8"));

const CLIENT_ONLY_SLUGS = new Set([
  "oculus",
  "embeddium",
  "entityculling",
  "immediatelyfast",
  "controlling",
  "searchables",
  "mouse-tweaks",
  "just-enough-resources-jer",
  "xaeros-minimap",
  "xaeros-world-map",
  "makeup-ultra-fast-shaders",
]);

function normalizeEnv(item) {
  if (item.folder === "shaderpacks" || CLIENT_ONLY_SLUGS.has(item.slug)) {
    return {
      client: item.folder === "shaderpacks" ? "optional" : "required",
      server: "unsupported",
    };
  }
  const validVals = new Set(["required", "optional", "unsupported"]);
  return {
    client: validVals.has(item.client_side) ? item.client_side : "required",
    server: validVals.has(item.server_side) ? item.server_side : "required",
  };
}

// Build modrinth.index.json
const files = lockData.items
  .slice()
  .sort((a, b) => `${a.folder}/${a.filename}`.localeCompare(`${b.folder}/${b.filename}`))
  .map((item) => {
    const sha1 = item.hashes?.sha1;
    const sha512 = item.hashes?.sha512;
    if (!/^[a-f0-9]{40}$/i.test(sha1) || !/^[a-f0-9]{128}$/i.test(sha512)) {
      throw new Error(`Invalid hashes for ${item.filename}`);
    }
    if (!item.size || item.size <= 0) {
      throw new Error(`Invalid fileSize for ${item.filename}`);
    }
    return {
      path: `${item.folder}/${item.filename}`,
      hashes: { sha1, sha512 },
      env: normalizeEnv(item),
      downloads: [item.url],
      fileSize: item.size,
    };
  });

const modrinthIndex = {
  formatVersion: 1,
  game: "minecraft",
  versionId: "3.0.0",
  name: "灰烬与奥术 Ash and Arcana v3",
  summary:
    "1.20.1 剑与魔法整合包 v3.0：六大职业专精与本命神器、Pufferfish 四系天赋、14 章 FTB Quests、天境与深暗彼岸双维度、Relics/Bountiful 联动、119 个模组（16G 内存基线）",
  files,
  dependencies: {
    minecraft: lockData.mc_version,
    forge: lockData.forge_version,
  },
};

// Pure Node.js standard PKZIP writer (UTF-8 flag + Deflate)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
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

function buildZip(entries) {
  const localParts = [];
  const cdParts = [];
  let offset = 0;

  for (const { zipPath, data } of entries) {
    if (zipPath.includes("\\") || zipPath.startsWith("/") || zipPath.includes("..")) {
      throw new Error(`Illegal ZIP entry path: ${zipPath}`);
    }
    const nameBuf = Buffer.from(zipPath, "utf8");
    const uncompSize = data.length;
    const crc = crc32(data);
    const deflated = zlib.deflateRawSync(data, { level: 6 });
    const useStore = deflated.length >= uncompSize;
    const compData = useStore ? data : deflated;
    const method = useStore ? 0 : 8;
    const flags = 0x0800; // UTF-8 filename bit

    // Local file header (30 bytes + name)
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4); // version needed 2.0
    lh.writeUInt16LE(flags, 6);
    lh.writeUInt16LE(method, 8);
    lh.writeUInt16LE(0, 10); // mod time
    lh.writeUInt16LE(0x5821, 12); // mod date
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(compData.length, 18);
    lh.writeUInt32LE(uncompSize, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    lh.writeUInt16LE(0, 28);

    localParts.push(lh, nameBuf, compData);

    // Central directory header (46 bytes + name)
    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0);
    cd.writeUInt16LE(20, 4); // version made by
    cd.writeUInt16LE(20, 6); // version needed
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
  }

  const cdBuf = Buffer.concat(cdParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, cdBuf, eocd]);
}

const indexJsonStr = JSON.stringify(modrinthIndex, null, 2);
fs.writeFileSync(path.join(PACK_ROOT, "modrinth.index.json"), indexJsonStr, "utf8");

const overrideFiles = walkDir(OVERRIDES_DIR);
// Validate every JSON file inside overrides before packaging!
let jsonChecked = 0;
for (const f of overrideFiles) {
  if (f.fullPath.endsWith(".json")) {
    JSON.parse(fs.readFileSync(f.fullPath, "utf8"));
    jsonChecked++;
  }
}

const zipEntries = [
  { zipPath: "modrinth.index.json", data: Buffer.from(indexJsonStr, "utf8") },
  ...overrideFiles.map((f) => ({
    zipPath: f.zipPath,
    data: fs.readFileSync(f.fullPath),
  })),
];

const zipBuf = buildZip(zipEntries);
fs.writeFileSync(OUT_MRPACK, zipBuf);

console.log(`Built ${OUT_MRPACK}`);
console.log(`  - MC ${lockData.mc_version} / Forge ${lockData.forge_version}`);
console.log(`  - Modrinth files indexed: ${files.length} (${files.length - 1} mods + 1 optional shaderpack)`);
console.log(`  - Override files bundled: ${overrideFiles.length} (${jsonChecked} JSON files syntax-verified)`);
console.log(`  - Archive size: ${(zipBuf.length / 1024).toFixed(1)} KB`);
