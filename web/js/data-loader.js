/**
 * 解析项目根 URL（其下应有 data/、profiles/）。
 * - 从仓库根预览：…/web/index.html → 根路径为 …/
 * - 仅打开 web 文件夹：…/index.html → 根路径为 web/（需 web/data 镜像）
 */
export function getProjectBase() {
  if (typeof window !== "undefined" && window.location?.href) {
    const loc = window.location;
    const path = loc.pathname.replace(/\\/g, "/");

    const webSlash = path.indexOf("/web/");
    if (webSlash !== -1) {
      const rootPath = path.slice(0, webSlash + 1) || "/";
      return new URL(rootPath, loc.origin);
    }

    if (/\/web\/index\.html$/i.test(path) || /\/web\/?$/i.test(path)) {
      return new URL(path.replace(/\/web(\/.*)?$/, "/") || "/", loc.origin);
    }

    return new URL("./", loc.href);
  }

  return new URL("../../", import.meta.url);
}

function candidateBases() {
  const bases = [getProjectBase()];
  if (typeof window !== "undefined") {
    bases.push(new URL("./", window.location.href));
  }
  bases.push(new URL("../../", import.meta.url));
  return [...new Set(bases.map((b) => b.href))].map((href) => new URL(href));
}

export async function loadJson(path) {
  let lastError = null;
  for (const base of candidateBases()) {
    const url = new URL(path, base);
    try {
      const res = await fetch(url);
      if (res.ok) return res.json();
      lastError = new Error(`加载失败: ${path} (${res.status}) @ ${url.pathname}`);
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError ?? new Error(`加载失败: ${path}`);
}

const SCORE_YEARS = [2023, 2024, 2025];
const SCORE_CATEGORIES = ["ac", "d", "acd"];

export async function loadScoreCatalog() {
  const schoolsData = await loadJson("data/schools/schools.json");
  const scores = [];
  const errors = [];

  for (const year of SCORE_YEARS) {
    for (const cat of SCORE_CATEGORIES) {
      const path = `data/scores/${year}-${cat}.json`;
      try {
        const data = await loadJson(path);
        scores.push(...data.scores);
      } catch (e) {
        errors.push(path);
      }
    }
  }

  return {
    schools: schoolsData.schools,
    schoolMap: new Map(schoolsData.schools.map((s) => [s.id, s])),
    scores,
    profile: await loadJson("profiles/pipi.json").catch(() => null),
    loadWarnings: errors,
  };
}

export async function loadAllData() {
  const [schools, scores2025, quotaLines, profile] = await Promise.all([
    loadJson("data/schools/schools.json"),
    loadJson("data/scores/2025-ac.json"),
    loadJson("data/rules/quota-control-lines-ac.json"),
    loadJson("profiles/pipi.json"),
  ]);

  const schoolMap = new Map(schools.schools.map((s) => [s.id, s]));
  const scoreMap2025 = new Map(scores2025.scores.map((s) => [s.school_id, s]));
  const quotaMap = new Map(quotaLines.schools.map((s) => [s.school_id, s]));

  return {
    schools: schools.schools,
    schoolMap,
    scores2025: scores2025.scores,
    scoreMap2025,
    quotaMap,
    profile,
  };
}
