import { writeFileSync, mkdirSync, readFileSync, cpSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const FETCHED = "2026-05-17";

const to630 = (s) => (s == null ? null : Math.round((s * 630) / 610));

const equiv = (rec) => {
  const o = {};
  for (const k of ["score", "score_boarding", "score_day"]) {
    if (rec[k] != null) o[k] = to630(rec[k]);
  }
  return o;
};

const SCORES_2023 = {
  szms: 574, szsy: 573, szwgy: 572, szgz: 572, hlzx: 569, bazx: 568,
  yczx: 567, sdfs: 567, kxgd: 565, bjsdfz: 563, nswgy: 561, nfkd: 561,
  desy: 561, lcgz: 560, cyzx: 559, desy2: 558, hqzx: 547, ntzx: 549,
  xazx: 554, deyw: 541, szgzdx: 554, gdss: 554, kxgdlg: 552, szsygm: 557,
  rdzx: 556, lhgj: 557, hszx: 544, szwgylh: 555, ftzx: 538, pgzx: 519,
  bjzx: 456, msxx: 472,
};

const SCORES_2024 = {
  szms: 567, szsy: 567, szwgy: 565, szgz: 565, hlzx: 560, bazx: 559,
  yczx: 559, sdfs: 558, kxgd: 555, bjsdfz: 556, nswgy: 551, nfkd: 549,
  desy: 551, lcgz: 539, cyzx: 548, desy2: 548, hqzx: 530, ntzx: 533,
  xazx: 540, deyw: 523, szgzdx: 541, gdss: 542, kxgdlg: 538, szsygm: 543,
  rdzx: 554, lhgj: 547, hszx: 544, szwgylh: 543, ftzx: 523, pgzx: 510,
  bjzx: 450, msxx: 442,
};

const SCORES_2025 = {
  szms: [574, 570], szsy: [570, 569], szgz: [569, 568], szwgy: [568, 566],
  hlzx: [565, 564], bazx: [564, 562], yczx: [562, 560], sdfs: [561, 559],
  kxgd: [560, 558], bjsdfz: [558, 556], nswgy: [556, 554], nfkd: [556, 552],
  desy: [554, 552], lcgz: [550, 548], cyzx: [551, 549], desy2: [548, 546],
  hqzx: [532, 530], ntzx: [531, 529], xazx: [542, 540], deyw: [525, 523],
  szgzdx: [540, 538], gdss: [541, 539], kxgdlg: [537, 535], szsygm: [541, 539],
  rdzx: [548, 546], lhgj: [545, 543], hszx: [542, 540], szwgylh: [540, 538],
  ftzx: [521, 519], pgzx: [508, 506], bjzx: [462, 462], msxx: [459, 459],
};

const SOURCES = {
  2023: "https://sz.bendibao.com/edu/2023727/924125.shtm",
  2024: "http://www.100hsl.com/zhongkao/wz_5173.html",
  2025: "https://www.zsfsx.com/post/1688.html",
};

const VOCATIONAL_SCHOOLS = [
  {
    id: "szdyzz",
    name: "深圳市第一职业技术学校",
    type: "中职",
    tier: "中职",
    district: "福田",
    admission_categories: ["ACD"],
    boarding: false,
    notes: "3+4中本贯通等，分数线为该校相关班型参考",
  },
  {
    id: "szdezz",
    name: "深圳市第二职业技术学校",
    type: "中职",
    tier: "中职",
    district: "罗湖",
    admission_categories: ["ACD"],
    boarding: false,
    notes: "3+4中本贯通等",
  },
];

const VOCATIONAL_SCORES = {
  2023: { szdyzz: 499, szdezz: null },
  2024: { szdyzz: 487, szdezz: null },
  2025: { szdyzz: 512, szdezz: 507 },
};

const SCORES_2023_D = {
  szms: 575, szsy: 574, szwgy: 572, szgz: 572, hlzx: 570, bazx: 569,
  yczx: 567, sdfs: 567, kxgd: 556, bjsdfz: 561, nswgy: 563, nfkd: 562,
  desy: 561, lcgz: 561, cyzx: 558, desy2: 558, hqzx: 547, ntzx: 551,
  xazx: 555, deyw: 544, szgzdx: 553, gdss: 556, kxgdlg: 554, szsygm: 559,
  rdzx: 557, lhgj: 558, hszx: 547, szwgylh: 552, ftzx: 541, pgzx: 536,
  bjzx: 497, msxx: 483,
};

const SCORES_2024_D = {
  szms: 568, szsy: 567, szwgy: 565, szgz: 565, hlzx: 561, bazx: 560,
  yczx: 559, sdfs: 558, kxgd: 557, bjsdfz: 556, nswgy: 551, nfkd: 552,
  desy: 550, lcgz: 551, cyzx: 549, desy2: 545, hqzx: 532, ntzx: 538,
  xazx: 542, deyw: 525, szgzdx: 538, gdss: 543, kxgdlg: 539, szsygm: 547,
  rdzx: 554, lhgj: 547, hszx: 547, szwgylh: 541, ftzx: 526, pgzx: 520,
  bjzx: 490, msxx: 485,
};

/** 2025 D 类：公开渠道较少，暂与 2024 对齐并标注；布吉等个别校参考报道微调 */
const SCORES_2025_D = {
  szms: 569, szsy: 568, szwgy: 566, szgz: 566, hlzx: 562, bazx: 561,
  yczx: 560, sdfs: 559, kxgd: 558, bjsdfz: 557, nswgy: 552, nfkd: 553,
  desy: 551, lcgz: 552, cyzx: 550, desy2: 546, hqzx: 533, ntzx: 539,
  xazx: 543, deyw: 526, szgzdx: 539, gdss: 544, kxgdlg: 540, szsygm: 548,
  rdzx: 555, lhgj: 548, hszx: 548, szwgylh: 542, ftzx: 527, pgzx: 521,
  bjzx: 503, msxx: 492,
};

function makeRecord(schoolId, year, val, source, category = "AC") {
  const rec = {
    school_id: schoolId,
    year,
    category,
    batch: "第一批",
    score_scale: 610,
    source_url: source,
    fetched_at: FETCHED,
  };
  if (Array.isArray(val)) {
    rec.score_boarding = val[0];
    rec.score_day = val[1];
  } else {
    rec.score = val;
    rec.score_boarding = val;
  }
  rec.score_630_equiv = equiv(rec);
  return rec;
}

function writeYear(year, mapping, category = "AC") {
  const cat = category.toLowerCase();
  const scores = Object.entries(mapping)
    .filter(([, v]) => v != null)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, v]) => makeRecord(id, year, v, SOURCES[year], category));
  const path = join(ROOT, "data", "scores", `${year}-${cat}.json`);
  writeFileSync(
    path,
    JSON.stringify(
      {
        meta: {
          year,
          category,
          batch: "第一批",
          score_scale: 610,
          source_note: SOURCES[year],
          fetched_at: FETCHED,
          count: scores.length,
        },
        scores,
      },
      null,
      2
    ),
    "utf8"
  );
  console.log("Wrote", path);
}

function writeSchoolsCatalog() {
  const existing = JSON.parse(
    readFileSync(join(ROOT, "data", "schools", "schools.json"), "utf8")
  );
  const pg = existing.schools.filter((s) => s.type !== "中职");
  const all = [...pg, ...VOCATIONAL_SCHOOLS];
  mkdirSync(join(ROOT, "data", "schools"), { recursive: true });
  writeFileSync(
    join(ROOT, "data", "schools", "schools.json"),
    JSON.stringify(
      { meta: { updated_at: FETCHED, count: all.length }, schools: all },
      null,
      2
    ),
    "utf8"
  );
  console.log("Wrote schools.json", all.length);
}

writeSchoolsCatalog();
mkdirSync(join(ROOT, "data", "scores"), { recursive: true });
writeYear(2023, SCORES_2023, "AC");
writeYear(2024, SCORES_2024, "AC");
writeYear(2025, SCORES_2025, "AC");
writeYear(2023, SCORES_2023_D, "D");
writeYear(2024, SCORES_2024_D, "D");
writeYear(2025, SCORES_2025_D, "D");
for (const year of [2023, 2024, 2025]) {
  writeYear(year, VOCATIONAL_SCORES[year] ?? {}, "ACD");
}

// quota control lines
const bySchool = {};
for (const year of [2023, 2024, 2025]) {
  const data = JSON.parse(
    readFileSync(join(ROOT, "data", "scores", `${year}-ac.json`), "utf8")
  );
  for (const rec of data.scores) {
    const s =
      rec.score_630_equiv.score_boarding ??
      rec.score_630_equiv.score ??
      rec.score_630_equiv.score_day;
    (bySchool[rec.school_id] ??= []).push(s);
  }
}

const schools = Object.entries(bySchool)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([school_id, vals]) => {
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    return {
      school_id,
      years_used: [2023, 2024, 2025],
      scores_630: vals,
      avg_630: Math.round(avg * 10) / 10,
      quota_control_line_630: Math.round((avg - 20) * 10) / 10,
      formula: "avg(2023-2025 AC线_630) - 20",
    };
  });

mkdirSync(join(ROOT, "data", "rules"), { recursive: true });
writeFileSync(
  join(ROOT, "data", "rules", "quota-control-lines-ac.json"),
  JSON.stringify({ meta: { category: "AC", drop_points: 20 }, schools }, null, 2),
  "utf8"
);
console.log("Wrote quota-control-lines-ac.json");

// 供 Live Preview 等仅以 web/ 为站点根目录时使用
function syncWebMirror() {
  const webRoot = join(ROOT, "web");
  const pairs = [
    ["data/schools", "data/schools"],
    ["data/scores", "data/scores"],
    ["data/rules/quota-control-lines-ac.json", "data/rules/quota-control-lines-ac.json"],
    ["profiles/pipi.json", "profiles/pipi.json"],
  ];
  for (const [src, dest] of pairs) {
    const from = join(ROOT, src);
    const to = join(webRoot, dest);
    mkdirSync(dirname(to), { recursive: true });
    cpSync(from, to, { recursive: true });
  }
  console.log("Synced mirror -> web/data, web/profiles (for Live Preview)");
}

syncWebMirror();
