import { primaryScore630 } from "./score-convert.js";

/**
 * 单人统招模拟：按志愿顺序，找第一个「预估分 >= 去年线」的学校。
 * @param {number} estimate630
 * @param {string[]} volunteerIds 志愿序号 1..n 的学校 id
 * @param {Map} scoreMap2025
 */
export function simulateUnified(estimate630, volunteerIds, scoreMap2025) {
  for (let i = 0; i < volunteerIds.length; i++) {
    const id = volunteerIds[i];
    const rec = scoreMap2025.get(id);
    if (!rec) continue;
    const line = primaryScore630(rec);
    if (line != null && estimate630 >= line) {
      return {
        admitted: true,
        volunteerIndex: i + 1,
        schoolId: id,
        cutoff630: line,
        margin: estimate630 - line,
      };
    }
  }
  return { admitted: false, volunteerIndex: null, schoolId: null };
}
