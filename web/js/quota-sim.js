/**
 * 简化名额分配模拟：达控制线且勾选「有名额」则视为录取。
 */
export function simulateQuota(
  estimate630,
  schoolId,
  quotaMap,
  hasQuotaAtSchool
) {
  const q = quotaMap.get(schoolId);
  if (!q) return { admitted: false, reason: "无控制线数据" };
  if (!hasQuotaAtSchool) {
    return {
      admitted: false,
      reason: "本校无分配名额（请在侧栏勾选或录入 quota 数据）",
      controlLine: q.quota_control_line_630,
    };
  }
  const line = q.quota_control_line_630;
  if (estimate630 >= line) {
    return {
      admitted: true,
      controlLine: line,
      margin: estimate630 - line,
    };
  }
  return {
    admitted: false,
    reason: "未达名额分配控制线",
    controlLine: line,
    margin: estimate630 - line,
  };
}
