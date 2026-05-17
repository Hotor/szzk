const BASE = new URL("../", import.meta.url);

export async function loadJson(path) {
  const res = await fetch(new URL(path, BASE));
  if (!res.ok) throw new Error(`加载失败: ${path} (${res.status})`);
  return res.json();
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
