#!/usr/bin/env python3
"""按来源独立抓取/初始化 AC 类第一批分数线，写入 data/scores/sources/{year}/{source_id}.json"""
from __future__ import annotations

import argparse
import json
from datetime import date
from pathlib import Path

from extract_ac_official import (  # noqa: E402 — 复用解析器
    YEAR_CONFIG,
    apply_ocr_fixes,
    attach_school_ids,
    extract_year as _legacy_extract,
    fetch_html,
    parse_bendibao_ac,
    parse_code_score_scope,
    parse_seq_boarding_day,
    table_cells,
    to_output_records,
)

ROOT = Path(__file__).resolve().parents[1]
REGISTRY_PATH = Path(__file__).with_name("score_source_registry.json")
SOURCES_ROOT = ROOT / "data" / "scores" / "sources"
TODAY = date.today().isoformat()


def load_registry() -> dict:
    return json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))


def parse_auto_source(fmt: str, html: str) -> list[dict]:
    cells = table_cells(html)
    if fmt == "seq_boarding_day":
        schools = parse_seq_boarding_day(cells)
    elif fmt == "code_score_scope":
        schools = parse_code_score_scope(cells)
    elif fmt == "bendibao_ac":
        schools = parse_bendibao_ac(cells)
    else:
        raise ValueError(f"unknown format: {fmt}")
    return schools


def write_source_file(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def manual_stub(year: int, src: dict, official_url: str) -> dict:
    return {
        "meta": {
            "year": year,
            "category": "AC",
            "batch": "第一批",
            "subsection": "普通高中AC类",
            "score_scale": 610,
            "source_id": src["id"],
            "source_label": src.get("label", src["id"]),
            "source_url": src["url"],
            "official_url": official_url,
            "kind": "manual",
            "status": "pending",
            "fetched_at": TODAY,
            "count": 0,
            "note": src.get("note", "请对照官方公告图片逐校录入 scores 数组，完成后将 status 改为 ok"),
        },
        "scores": [],
    }


def fetch_auto_year_source(year: int, src: dict, official_url: str) -> dict:
    fmt = src["format"]
    html = fetch_html(src["url"])
    schools = parse_auto_source(fmt, html)
    apply_ocr_fixes(year, schools)
    attach_school_ids(schools)
    mapped = sum(1 for s in schools if s.get("school_id"))
    method = {
        "seq_boarding_day": "html_table_parse",
        "code_score_scope": "html_table_parse_single_line",
        "bendibao_ac": "bendibao_table_parse",
    }[fmt]
    return {
        "meta": {
            "year": year,
            "category": "AC",
            "batch": "第一批",
            "subsection": "普通高中AC类",
            "score_scale": 610,
            "source_id": src["id"],
            "source_label": src.get("label", src["id"]),
            "source_url": src["url"],
            "official_url": official_url,
            "kind": "auto",
            "status": "ok",
            "extraction_method": method,
            "fetched_at": TODAY,
            "count": len(schools),
            "mapped_school_id_count": mapped,
        },
        "scores": to_output_records(schools),
    }


def process_year(year: int, registry: dict, only_source: str | None = None) -> None:
    year_cfg = registry["years"][str(year)]
    official_url = year_cfg["official_url"]
    for src in year_cfg["sources"]:
        sid = src["id"]
        if only_source and sid != only_source:
            continue
        out_path = SOURCES_ROOT / str(year) / f"{sid}.json"
        if src["kind"] == "manual":
            if out_path.exists():
                existing = json.loads(out_path.read_text(encoding="utf-8"))
                if existing.get("meta", {}).get("status") == "ok" and existing.get("scores"):
                    print(f"Skip manual {year}/{sid}: already filled")
                    continue
            payload = manual_stub(year, src, official_url)
            write_source_file(out_path, payload)
            print(f"Wrote manual stub -> {out_path}")
            continue
        payload = fetch_auto_year_source(year, src, official_url)
        write_source_file(out_path, payload)
        print(
            f"Wrote {payload['meta']['count']} schools "
            f"({payload['meta']['mapped_school_id_count']} mapped) -> {out_path}"
        )


def migrate_legacy_extracted() -> None:
    """将旧 *-ac-official-extracted.json 迁入 sources/（若新路径尚不存在）。"""
    legacy_map = {
        2023: ("bendibao", "2023-ac-official-extracted.json"),
        2024: ("100hsl", "2024-ac-official-extracted.json"),
        2025: ("100hsl", "2025-ac-official-extracted.json"),
    }
    for year, (source_id, legacy_name) in legacy_map.items():
        legacy_path = ROOT / "data" / "scores" / legacy_name
        new_path = SOURCES_ROOT / str(year) / f"{source_id}.json"
        if not legacy_path.exists() or new_path.exists():
            continue
        data = json.loads(legacy_path.read_text(encoding="utf-8"))
        meta = data.get("meta", {})
        meta["source_id"] = source_id
        meta["source_url"] = meta.pop("transcription_source_url", meta.get("source_url", ""))
        meta["official_url"] = meta.pop("official_source_url", "")
        meta["kind"] = "auto"
        meta["status"] = "ok"
        data["meta"] = meta
        write_source_file(new_path, data)
        print(f"Migrated legacy -> {new_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="按来源独立采集分数线")
    parser.add_argument(
        "years",
        nargs="*",
        type=int,
        default=[2023, 2024, 2025],
    )
    parser.add_argument("--source", help="仅处理指定 source_id")
    parser.add_argument(
        "--migrate-legacy",
        action="store_true",
        help="从 *-ac-official-extracted.json 迁移到 sources/",
    )
    parser.add_argument(
        "--legacy-extract",
        action="store_true",
        help="同时写旧版 official-extracted 文件（兼容）",
    )
    args = parser.parse_args()
    registry = load_registry()

    if args.migrate_legacy:
        migrate_legacy_extracted()

    for year in args.years:
        key = str(year)
        if key not in registry["years"]:
            raise SystemExit(f"registry 中无 {year} 年配置")
        process_year(year, registry, args.source)
        if args.legacy_extract and year in YEAR_CONFIG:
            _legacy_extract(year)


if __name__ == "__main__":
    main()
