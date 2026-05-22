#!/usr/bin/env node
/** 用同 year 已有 official_code 的来源，为缺代码的记录补全代码与 school_id */
import { readFileSync, writeFileSync, readdirSync, existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SOURCES = join(ROOT, "data", "scores", "sources");

const normName = (n) =>
  (n || "")
    .replace(/\s+/g, "")
    .replace(/（/g, "(")
    .replace(/）/g, ")")
    .replace(/\(一\)|\(二\)|\(三\)/g, "")
    .replace(/人/g, "")
    .replace(/\(集团\)/g, "")
    .replace(/深大附中/g, "深圳大学附属中学")
    .replace(/北师大/g, "北京师范大学");

function buildIndex(year) {
  const dir = join(SOURCES, String(year));
  const codeByName = new Map();
  const idByCode = new Map();
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const data = JSON.parse(readFileSync(join(dir, f), "utf8"));
    for (const rec of data.scores || []) {
      if (rec.official_code) {
        codeByName.set(normName(rec.name), rec.official_code);
        if (rec.school_id) idByCode.set(rec.official_code, rec.school_id);
      }
    }
  }
  return { codeByName, idByCode };
}

function enrich(year, sourceId) {
  const path = join(SOURCES, String(year), `${sourceId}.json`);
  if (!existsSync(path)) throw new Error(`missing ${path}`);
  const data = JSON.parse(readFileSync(path, "utf8"));
  const { codeByName, idByCode } = buildIndex(year);
  let added = 0;
  for (const rec of data.scores) {
    if (rec.official_code) continue;
    const code = codeByName.get(normName(rec.name));
    if (code) {
      rec.official_code = code;
      if (idByCode.get(code)) rec.school_id = idByCode.get(code);
      added++;
    }
  }
  const mapped = data.scores.filter((s) => s.school_id).length;
  data.meta.mapped_school_id_count = mapped;
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
  console.log(`${year}/${sourceId}: added official_code to ${added} rows, mapped=${mapped}`);
}

const [year, sourceId] = process.argv.slice(2).map(String);
if (!year || !sourceId) {
  console.error("Usage: node scripts/enrich_source_records.mjs YEAR SOURCE_ID");
  process.exit(1);
}
enrich(Number(year), sourceId);
