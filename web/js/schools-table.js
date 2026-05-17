import { loadScoreCatalog } from "./data-loader.js";
import { primaryScore630, to630 } from "./score-convert.js";

const $ = (id) => document.getElementById(id);

function formatCell(rec) {
  if (!rec) return "—";
  const eq = rec.score_630_equiv || {};
  const b = eq.score_boarding ?? eq.score;
  const d = eq.score_day;
  if (d != null && b != null && d !== b) return `${b} / ${d}`;
  if (b != null) return String(b);
  if (d != null) return String(d);
  return "—";
}

function pickReference630(rec) {
  if (!rec) return null;
  const eq = rec.score_630_equiv || {};
  const boarding = eq.score_boarding ?? eq.score;
  const day = eq.score_day;
  if (boarding != null) return boarding;
  if (day != null) return day;
  return primaryScore630(rec);
}

function hasDistinctDay(rec) {
  if (!rec) return false;
  const d = rec.score_day;
  const b = rec.score_boarding ?? rec.score;
  return d != null && (b == null || d !== b);
}

function schoolTypeBucket(type) {
  if (type === "中职") return "vocational";
  if (type && type.includes("普高")) return "senior";
  return "other";
}

function buildRows(catalog, filters) {
  const { schoolMap, scores } = catalog;
  const years = filters.yearMode === "1" ? [2025] : [2023, 2024, 2025];
  const categories =
    filters.category === "all"
      ? ["AC", "D", "ACD"]
      : [filters.category];

  const scoreIndex = new Map();
  for (const rec of scores) {
    if (!categories.includes(rec.category)) continue;
    scoreIndex.set(`${rec.school_id}|${rec.category}|${rec.year}`, rec);
  }

  const rowKeys = new Set();
  for (const key of scoreIndex.keys()) {
    const [sid, cat] = key.split("|");
    const school = schoolMap.get(sid);
    if (!school) continue;
    const bucket = schoolTypeBucket(school.type);
    if (filters.schoolType === "senior" && bucket !== "senior") continue;
    if (filters.schoolType === "vocational" && bucket !== "vocational") continue;
    rowKeys.add(`${sid}|${cat}`);
  }

  const est = filters.estimate;
  const low = est - filters.marginDown;
  const high = est + filters.marginUp;

  const rows = [];

  for (const key of rowKeys) {
    const [schoolId, category] = key.split("|");
    const school = schoolMap.get(schoolId);
    if (!school) continue;

    let latestRef = null;
    const yearCells = {};
    let anyDay = false;

    for (const y of years) {
      const rec = scoreIndex.get(`${schoolId}|${category}|${y}`);
      yearCells[y] = rec;
      if (rec) {
        if (hasDistinctDay(rec)) anyDay = true;
        if (y === years[years.length - 1]) latestRef = pickReference630(rec);
      }
    }

    if (filters.dayOnly === "yes" && !anyDay) continue;

    if (latestRef != null && (latestRef < low || latestRef > high)) continue;

    const canAdmit = latestRef != null && est >= latestRef;
    const inBand = latestRef != null && latestRef >= low && latestRef <= high;

    rows.push({
      school,
      category,
      yearCells,
      years,
      latestRef,
      canAdmit,
      inBand,
    });
  }

  rows.sort((a, b) => {
    const la = a.latestRef ?? 0;
    const lb = b.latestRef ?? 0;
    return lb - la;
  });

  return rows;
}

function renderTable(rows, years) {
  const thead = $("score-table-head");
  const tbody = $("score-table-body");
  const yearHeaders = years
    .map((y) => `<th>${y}年<br><span class="th-sub">630 · 宿/走</span></th>`)
    .join("");

  thead.innerHTML = `
    <tr>
      <th>学校</th>
      <th>类型</th>
      <th>区</th>
      <th>类别</th>
      ${yearHeaders}
      <th>参考线<br><span class="th-sub">最近年·住宿</span></th>
      <th>线差</th>
    </tr>
  `;

  const est = Number($("filter-estimate").value);
  tbody.innerHTML = "";

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="${5 + years.length}" class="empty">没有符合筛选条件的学校</td></tr>`;
    return;
  }

  for (const row of rows) {
    const tr = document.createElement("tr");
    if (row.canAdmit) tr.classList.add("row-hit");
    else if (row.inBand) tr.classList.add("row-band");

    const yearTds = row.years
      .map((y) => `<td class="num">${formatCell(row.yearCells[y])}</td>`)
      .join("");

    const diff =
      row.latestRef != null ? est - row.latestRef : null;
    const diffStr =
      diff == null
        ? "—"
        : diff >= 0
          ? `+${diff}`
          : String(diff);

    tr.innerHTML = `
      <td class="name">${row.school.name}</td>
      <td>${row.school.type}</td>
      <td>${row.school.district}</td>
      <td>${row.category}</td>
      ${yearTds}
      <td class="num">${row.latestRef ?? "—"}</td>
      <td class="num ${diff != null && diff >= 0 ? "pos" : "neg"}">${diffStr}</td>
    `;
    tbody.appendChild(tr);
  }
}

function updateSummary(rows) {
  const est = Number($("filter-estimate").value);
  const hit = rows.filter((r) => r.canAdmit).length;
  const band = rows.filter((r) => r.inBand).length;
  $("table-summary").textContent = `共 ${rows.length} 条记录 · 预估分 ${est}（630）· 预计可达线 ${hit} 所 · 落在分数带内 ${band} 所`;
}

function readFilters() {
  return {
    yearMode: document.querySelector('input[name="year-mode"]:checked')?.value ?? "1",
    schoolType: document.querySelector('input[name="school-type"]:checked')?.value ?? "senior",
    category: document.querySelector('input[name="category"]:checked')?.value ?? "AC",
    dayOnly: document.querySelector('input[name="day-only"]:checked')?.value ?? "all",
    estimate: Number($("filter-estimate").value),
    marginUp: Number($("filter-margin-up").value) || 0,
    marginDown: Number($("filter-margin-down").value) || 0,
  };
}

function applyProfile(profile) {
  if (!profile) return;
  const p = profile.score_estimates_630;
  if (p?.baseline != null) $("filter-estimate").value = p.baseline;
  $("filter-estimate-val").textContent = $("filter-estimate").value;
}

let catalog = null;

function refresh() {
  if (!catalog) return;
  const filters = readFilters();
  const years = filters.yearMode === "1" ? [2025] : [2023, 2024, 2025];
  $("band-hint").textContent = `显示录取参考线 ∈ [${filters.estimate - filters.marginDown}, ${filters.estimate + filters.marginUp}]（630）`;
  const rows = buildRows(catalog, filters);
  renderTable(rows, years);
  updateSummary(rows);
}

async function init() {
  const errEl = $("load-error");
  try {
    catalog = await loadScoreCatalog();
    errEl.hidden = true;
    applyProfile(catalog.profile);

    if (catalog.loadWarnings?.length) {
      $("data-warn").textContent = `部分数据文件未加载：${catalog.loadWarnings.join(", ")}`;
    }

    $("filter-estimate").addEventListener("input", () => {
      $("filter-estimate-val").textContent = $("filter-estimate").value;
      refresh();
    });
    $("filter-margin-up").addEventListener("input", refresh);
    $("filter-margin-down").addEventListener("input", refresh);

    document.querySelectorAll(".filters input").forEach((el) => {
      el.addEventListener("change", refresh);
    });

    document.querySelectorAll("[data-est-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.estPreset;
        const v = catalog.profile?.score_estimates_630?.[key];
        if (v != null) {
          $("filter-estimate").value = v;
          $("filter-estimate-val").textContent = v;
          refresh();
        }
      });
    });

    refresh();
  } catch (e) {
    errEl.hidden = false;
    errEl.textContent = `数据加载失败：${e.message}。请从项目根目录用 Live Preview 打开，并运行 node scripts/generate_score_data.mjs 同步 web/data。`;
  }
}

init();
