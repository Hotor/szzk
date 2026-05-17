#!/usr/bin/env python3
"""计算各校 AC 类名额分配录取控制线（630 分制估算）。"""
from __future__ import annotations

import json
from pathlib import Path

from convert_scores import to_630

ROOT = Path(__file__).resolve().parents[1]
DROP = 20


def primary_score(rec: dict) -> int:
    eq = rec.get("score_630_equiv") or {}
    for k in ("score_boarding", "score", "score_day"):
        if k in eq and eq[k] is not None:
            return int(eq[k])
    for k in ("score_boarding", "score", "score_day"):
        if k in rec and rec[k] is not None:
            return to_630(rec[k])  # type: ignore
    raise ValueError(rec["school_id"])


def main() -> None:
    by_school: dict[str, list[int]] = {}
    for year in (2023, 2024, 2025):
        data = json.loads((ROOT / "data" / "scores" / f"{year}-ac.json").read_text(encoding="utf-8"))
        for rec in data["scores"]:
            by_school.setdefault(rec["school_id"], []).append(primary_score(rec))

    lines = []
    for sid, vals in sorted(by_school.items()):
        avg = sum(vals) / len(vals)
        lines.append({
            "school_id": sid,
            "years_used": [2023, 2024, 2025],
            "scores_630": vals,
            "avg_630": round(avg, 1),
            "quota_control_line_630": round(avg - DROP, 1),
            "formula": "avg(2023-2025 AC线_630) - 20",
        })

    out = ROOT / "data" / "rules" / "quota-control-lines-ac.json"
    out.write_text(
        json.dumps({"meta": {"category": "AC", "drop_points": DROP}, "schools": lines}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"Wrote {out} ({len(lines)} schools)")


if __name__ == "__main__":
    main()
