#!/usr/bin/env python3
"""将图片 OCR/视觉提取的 JSON 合并写入 data/scores/sources/{year}/{source_id}.json"""
from __future__ import annotations

import argparse
import json
from datetime import date
from pathlib import Path

from extract_ac_official import attach_school_ids, norm_name

ROOT = Path(__file__).resolve().parents[1]
SOURCES_ROOT = ROOT / "data" / "scores" / "sources"
REGISTRY = json.loads(
    (Path(__file__).parent / "score_source_registry.json").read_text(encoding="utf-8")
)


def is_ac_scope(scope: str) -> bool:
    if not scope:
        return False
    s = scope.replace(" ", "")
    if "ACD" in s:
        return False
    if "D类" in s and "AC类" not in s:
        return False
    return "AC类" in s


def normalize_row(raw: dict) -> dict:
    rec = {
        "seq": raw.get("seq"),
        "name": raw.get("name", "").replace("（", "(").replace("）", ")"),
        "score_boarding": raw.get("score_boarding"),
        "score_day": raw.get("score_day"),
    }
    if raw.get("official_code"):
        rec["official_code"] = raw["official_code"]
    if raw.get("tie_break"):
        rec["tie_break_boarding"] = raw["tie_break"]
    elif raw.get("tie_break_boarding"):
        rec["tie_break_boarding"] = raw["tie_break_boarding"]
    if raw.get("tie_break_day"):
        rec["tie_break_day"] = raw["tie_break_day"]
    if raw.get("scope"):
        rec["scope"] = raw["scope"]
    return rec


def dedupe_by_code(rows: list[dict]) -> list[dict]:
    seen: dict[str, dict] = {}
    for r in rows:
        key = r.get("official_code") or norm_name(r.get("name", ""))
        if key not in seen:
            seen[key] = r
    return sorted(seen.values(), key=lambda x: (x.get("seq") or 999, x.get("official_code") or ""))


def write_source(
    year: int,
    source_id: str,
    rows: list[dict],
    *,
    extraction_method: str = "vision_image_parse",
    extra_note: str | None = None,
) -> Path:
    year_cfg = REGISTRY["years"][str(year)]
    src_cfg = next(s for s in year_cfg["sources"] if s["id"] == source_id)
    schools = [normalize_row(r) for r in rows if is_ac_scope(r.get("scope", ""))]
    schools = dedupe_by_code(schools)
    attach_school_ids(schools)
    mapped = sum(1 for s in schools if s.get("school_id"))

    meta = {
        "year": year,
        "category": "AC",
        "batch": "第一批",
        "subsection": "普通高中AC类",
        "score_scale": 610,
        "source_id": source_id,
        "source_label": src_cfg.get("label", source_id),
        "source_url": src_cfg["url"],
        "official_url": year_cfg["official_url"],
        "kind": "auto" if src_cfg["kind"] == "auto" else "manual",
        "status": "ok",
        "extraction_method": extraction_method,
        "fetched_at": date.today().isoformat(),
        "count": len(schools),
        "mapped_school_id_count": mapped,
    }
    if extra_note:
        meta["note"] = extra_note

    out = SOURCES_ROOT / str(year) / f"{source_id}.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(
        json.dumps({"meta": meta, "scores": schools}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(schools)} AC rows ({mapped} mapped) -> {out}")
    return out


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("year", type=int)
    parser.add_argument("source_id")
    parser.add_argument("input_json", type=Path, help="JSON array file of extracted rows")
    parser.add_argument("--method", default="vision_image_parse")
    parser.add_argument("--note", default=None)
    args = parser.parse_args()
    rows = json.loads(args.input_json.read_text(encoding="utf-8"))
    if isinstance(rows, dict) and "scores" in rows:
        rows = rows["scores"]
    write_source(
        args.year,
        args.source_id,
        rows,
        extraction_method=args.method,
        extra_note=args.note,
    )


if __name__ == "__main__":
    main()
