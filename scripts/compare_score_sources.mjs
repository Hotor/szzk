#!/usr/bin/env node
/**
 * 对比同一年份各来源的 AC 分数线，输出 JSON + Markdown 报告。
 * 用法: node scripts/compare_score_sources.mjs [2023] [2024] [2025]
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SOURCES_ROOT = join(ROOT, "data", "scores", "sources");
const REPORTS_ROOT = join(ROOT, "data", "scores", "reports");

const normName = (n) =>
  (n || "")
    .replace(/\s+/g, "")
    .replace(/（/g, "(")
    .replace(/）/g, ")");

function loadSource(year, fileName) {
  const path = join(SOURCES_ROOT, String(year), fileName);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8"));
}

function schoolKey(rec) {
  // 优先用学校代码对齐（跨来源最稳定）
  if (rec.official_code) return `code:${rec.official_code}`;
  if (rec.school_id) return `id:${rec.school_id}`;
  return `name:${normName(rec.name)}`;
}

function scoreTuple(rec) {
  return {
    boarding: rec.score_boarding ?? rec.score ?? null,
    day: rec.score_day ?? rec.score ?? null,
  };
}

function tuplesEqual(a, b) {
  return a.boarding === b.boarding && a.day === b.day;
}

function listSources(year) {
  const dir = join(SOURCES_ROOT, String(year));
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort();
}

function compareYear(year) {
  const files = listSources(year);
  const loaded = files
    .map((f) => ({ file: f, data: loadSource(year, f) }))
    .filter((x) => x.data);

  const ready = loaded.filter(
    (x) =>
      x.data.meta?.status === "ok" &&
      Array.isArray(x.data.scores) &&
      x.data.scores.length > 0
  );

  const pending = loaded.filter((x) => x.data.meta?.status !== "ok" || !x.data.scores?.length);

  const report = {
    meta: {
      year,
      category: "AC",
      compared_at: new Date().toISOString().slice(0, 10),
      sources_total: loaded.length,
      sources_ready: ready.map((x) => x.data.meta.source_id),
      sources_pending: pending.map((x) => ({
        source_id: x.data.meta?.source_id ?? x.file.replace(".json", ""),
        status: x.data.meta?.status ?? "missing",
        label: x.data.meta?.source_label,
      })),
    },
    summary: {
      agree_count: 0,
      diff_count: 0,
      only_in_one_source: [],
    },
    diffs: [],
    agreements_sample: [],
  };

  if (ready.length < 2) {
    report.summary.note =
      ready.length === 0
        ? "尚无已采集来源，请先运行 fetch_score_sources.py"
        : `仅 ${ready.length} 个来源已采集（${ready[0].data.meta.source_id}），需至少 2 个来源才能交叉对比`;
    return report;
  }

  const codeByNormName = new Map();
  const idByCode = new Map();
  for (const { data } of ready) {
    for (const rec of data.scores) {
      if (rec.official_code) {
        codeByNormName.set(normName(rec.name), rec.official_code);
        if (rec.school_id) idByCode.set(rec.official_code, rec.school_id);
      }
    }
  }

  const canonicalKey = (rec) => {
    if (rec.official_code) return `code:${rec.official_code}`;
    const nk = normName(rec.name);
    if (codeByNormName.has(nk)) return `code:${codeByNormName.get(nk)}`;
    if (rec.school_id) return `id:${rec.school_id}`;
    return `name:${nk}`;
  };

  const bySource = new Map();
  for (const { data } of ready) {
    const sid = data.meta.source_id;
    const map = new Map();
    for (const rec of data.scores) {
      map.set(canonicalKey(rec), { rec, scores: scoreTuple(rec) });
    }
    bySource.set(sid, map);
  }

  const allKeys = new Set();
  for (const m of bySource.values()) {
    for (const k of m.keys()) allKeys.add(k);
  }

  for (const key of [...allKeys].sort()) {
    const present = [];
    for (const [sid, m] of bySource) {
      if (m.has(key)) present.push({ sid, ...m.get(key) });
    }
    if (present.length < 2) {
      if (present.length === 1) {
        report.summary.only_in_one_source.push({
          key,
          name: present[0].rec.name,
          only_in: present[0].sid,
          scores: present[0].scores,
        });
      }
      continue;
    }

    const readyIds = ready.map((x) => x.data.meta.source_id);
    if (present.length < readyIds.length) {
      const missing = readyIds.filter((sid) => !present.some((p) => p.sid === sid));
      report.summary.only_in_some_sources ??= [];
      report.summary.only_in_some_sources.push({
        key,
        name: present[0].rec.name,
        school_id: present[0].rec.school_id ?? null,
        official_code: present[0].rec.official_code ?? null,
        present_in: present.map((p) => p.sid),
        missing_in: missing,
        scores: Object.fromEntries(
          present.map((p) => [
            p.sid,
            { score_boarding: p.scores.boarding, score_day: p.scores.day },
          ])
        ),
      });
    }

    const base = present[0].scores;
    const allSame = present.every((p) => tuplesEqual(p.scores, base));
    const entry = {
      key,
      name: present[0].rec.name,
      school_id: present[0].rec.school_id ?? null,
      official_code: present[0].rec.official_code ?? null,
      by_source: Object.fromEntries(
        present.map((p) => [
          p.sid,
          {
            score_boarding: p.scores.boarding,
            score_day: p.scores.day,
          },
        ])
      ),
    };

    if (allSame) {
      report.summary.agree_count += 1;
      if (report.agreements_sample.length < 5) {
        report.agreements_sample.push(entry);
      }
    } else {
      report.summary.diff_count += 1;
      report.diffs.push(entry);
    }
  }

  report.diffs.sort((a, b) => (a.school_id || a.name).localeCompare(b.school_id || b.name));
  return report;
}

function toMarkdown(report) {
  const y = report.meta.year;
  const lines = [
    `# ${y} 年 AC 类第一批 — 来源对比报告`,
    "",
    `生成日期：${report.meta.compared_at}`,
    "",
    "## 来源状态",
    "",
    `- 已采集可对比：${report.meta.sources_ready.join("、") || "（无）"}`,
  ];
  if (report.meta.sources_pending.length) {
    lines.push("- 待采集 / 待人工：");
    for (const p of report.meta.sources_pending) {
      lines.push(`  - **${p.source_id}**（${p.label || p.source_id}）：${p.status}`);
    }
  }
  lines.push("", "## 汇总", "");
  if (report.summary.note) {
    lines.push(`> ${report.summary.note}`, "");
    return lines.join("\n");
  }
  lines.push(
    `- 多来源一致：${report.summary.agree_count} 校`,
    `- 分数不一致：${report.summary.diff_count} 校`,
    `- 仅出现在单一来源：${report.summary.only_in_one_source.length} 校`,
    ""
  );

  if (report.diffs.length) {
    lines.push("## 需人工裁定（分数不一致）", "", "| 学校 | school_id | " + report.meta.sources_ready.map((s) => s).join(" | ") + " |", "|------|-----------|" + report.meta.sources_ready.map(() => "---").join("|") + "|");
    for (const d of report.diffs) {
      const cols = report.meta.sources_ready.map((sid) => {
        const v = d.by_source[sid];
        if (!v) return "—";
        const b = v.score_boarding ?? "—";
        const day = v.score_day ?? "—";
        return b === day ? `${b}` : `宿${b}/走${day}`;
      });
      lines.push(`| ${d.name} | ${d.school_id || "—"} | ${cols.join(" | ")} |`);
    }
    lines.push("", "请在 `data/scores/adjudication/` 填写裁定结果。", "");
  } else {
    lines.push("## 需人工裁定", "", "（无分数冲突）", "");
  }

  if (report.summary.only_in_one_source.length) {
    lines.push("## 仅单一来源出现的学校", "");
    for (const o of report.summary.only_in_one_source.slice(0, 30)) {
      lines.push(`- ${o.name}（仅 ${o.only_in}）`);
    }
    if (report.summary.only_in_one_source.length > 30) {
      lines.push(`- … 另有 ${report.summary.only_in_one_source.length - 30} 校`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

function main() {
  const years = process.argv.slice(2).map(Number).filter(Boolean);
  const targetYears = years.length ? years : [2023, 2024, 2025];
  mkdirSync(REPORTS_ROOT, { recursive: true });

  for (const year of targetYears) {
    const report = compareYear(year);
    const jsonPath = join(REPORTS_ROOT, `${year}-ac-sources-diff.json`);
    const mdPath = join(REPORTS_ROOT, `${year}-ac-sources-diff.md`);
    writeFileSync(jsonPath, JSON.stringify(report, null, 2) + "\n");
    writeFileSync(mdPath, toMarkdown(report));
    console.log(
      `Wrote ${jsonPath}`,
      report.summary.note ||
        `(agree=${report.summary.agree_count}, diff=${report.summary.diff_count})`
    );
  }
}

main();
