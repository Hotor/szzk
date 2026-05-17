export const SCALE_610 = 610;
export const SCALE_630 = 630;

export function to630(score610) {
  if (score610 == null || Number.isNaN(Number(score610))) return null;
  return Math.round((Number(score610) * SCALE_630) / SCALE_610);
}

export function primaryScore630(record) {
  const eq = record.score_630_equiv || {};
  return (
    eq.score_boarding ??
    eq.score ??
    eq.score_day ??
    to630(record.score_boarding ?? record.score ?? record.score_day)
  );
}

export function margin(estimate630, line630) {
  if (estimate630 == null || line630 == null) return null;
  return estimate630 - line630;
}

export function marginLabel(m) {
  if (m == null) return "—";
  if (m >= 5) return `+${m} 较稳`;
  if (m >= 0) return `+${m} 边缘`;
  return `${m} 偏高`;
}
