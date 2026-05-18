#!/usr/bin/env python3
"""从官方公告的转载 HTML 表解析各年第一批 AC 普高录取线。"""
from __future__ import annotations

import argparse
import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

SCHOOL_ID_BY_NAME: dict[str, str] = {
    "深圳中学(一)": "szms",
    "深圳实验学校(高中部)(一)": "szsy",
    "深圳实验学校(高中部人(一)": "szsy",
    "深圳实验学校(光明高中部)(一)": "szsygm",
    "深圳外国语学校(一)": "szwgy",
    "深圳外国语学校龙华高中部(一)": "szwgylh",
    "深圳市高级中学中心校区(一)": "szgz",
    "深圳市高级中学东校区(一)": "szgzdx",
    "深圳大学附属中学(深大附中)(一)": "sdfs",
    "深圳大学附属中学(深大附中)": "sdfs",
    "深圳市第二实验学校(一)": "desy2",
    "深圳市第二高级中学(一)": "desy",
    "深圳第二外国语学校(一)": "deyw",
    "深圳科学高中(一)": "kxgd",
    "深圳科学高中龙岗分校(一)": "kxgdlg",
    "南方科技大学附属中学(一)": "nfkd",
    "南方科技大学附属中学": "nfkd",
    "广东实验中学深圳学校(一)": "gdss",
    "广东实验中学深圳学校": "gdss",
    "红岭中学(一)": "hlzx",
    "红岭中学": "hlzx",
    "福田中学(一)": "ftzx",
    "福田中学": "ftzx",
    "翠园中学(一)": "cyzx",
    "翠园中学": "cyzx",
    "深圳市美术学校(一)": "msxx",
    "深圳市美术学校": "msxx",
    "南头中学": "ntzx",
    "育才中学(一)": "yczx",
    "育才中学": "yczx",
    "华侨城高级中学(一)": "hqzx",
    "华侨城高级中学": "hqzx",
    "北京师范大学南山附属学校(一)": "bjsdfz",
    "北京师范大学南山附属学校": "bjsdfz",
    "南山外国语学校(集团)高级中学(一)": "nswgy",
    "南山外国语学校(集团)高级中学": "nswgy",
    "宝安中学(集团)高中部(一)": "bazx",
    "宝安中学(集团)高中部": "bazx",
    "新安中学(集团)高中部(一)": "xazx",
    "新安中学(集团)高中部": "xazx",
    "龙城高级中学(一)": "lcgz",
    "龙城高级中学": "lcgz",
    "平冈中学(一)": "pgzx",
    "平冈中学": "pgzx",
    "布吉中学(一)": "bjzx",
    "布吉中学": "bjzx",
    "龙华高级中学(一)": "lhgj",
    "龙华高级中学": "lhgj",
    "深圳市红山中学(一)": "hszx",
    "深圳市红山中学": "hszx",
    "人大附中深圳学校(一)": "rdzx",
    "人大附中深圳学校": "rdzx",
    "深圳中学": "szms",
    "南头中学(一)": "ntzx",
    "华侨城中学(一)": "hqzx",
    "深圳实验学校光明高中部(一)": "szsygm",
    "北师大南山附属学校中学部(一)": "bjsdfz",
    "北京师范大学南山附属学校中学部(一)": "bjsdfz",
    "深圳市南山外国语学校(集团)高级中学(一)": "nswgy",
    "深圳实验学校(高中部)": "szsy",
    "深圳实验学校(光明高中部)": "szsygm",
    "深圳外国语学校": "szwgy",
    "深圳外国语学校龙华高中部": "szwgylh",
    "深圳市高级中学中心校区": "szgz",
    "深圳市高级中学东校区": "szgzdx",
    "深圳科学高中": "kxgd",
    "深圳科学高中龙岗分校": "kxgdlg",
    "深圳市第二实验学校": "desy2",
    "深圳市第二高级中学": "desy",
    "深圳第二外国语学校": "deyw",
}

YEAR_CONFIG = {
    2025: {
        "official_url": "https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_12297643.html",
        "transcription_url": "http://www.100hsl.com/zhongkao/wz_7419.html",
        "format": "seq_boarding_day",
        "fetched_at": "2026-05-18",
    },
    2024: {
        "official_url": "https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_11470299.html",
        "transcription_url": "http://www.100hsl.com/zhongkao/wz_5173.html",
        "format": "code_score_scope",
        "fetched_at": "2026-05-18",
    },
    2023: {
        "official_url": "https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_10741856.html",
        "transcription_url": "https://sz.bendibao.com/edu/2023727/924125.shtm",
        "format": "bendibao_ac",
        "fetched_at": "2026-05-18",
        "transcription_note": "官方为图片表；本地宝转载无学校代码/住宿走读分列，分数为 AC 类单线",
    },
}


def norm_name(name: str) -> str:
    return (
        re.sub(r"\s+", "", name)
        .replace("（", "(")
        .replace("）", ")")
    )


def parse_score(raw: str) -> int | None:
    raw = raw.replace("×", "").replace("。", "").strip()
    if not raw:
        return None
    m = re.search(r"(\d{3,4})", raw.lstrip("-"))
    if not m:
        return None
    v = int(m.group(1))
    if 400 <= v <= 610:
        return v
    return None


def is_category(cell: str) -> bool:
    return cell.startswith("住宿") or cell.startswith("走读")


def is_school_code(cell: str) -> bool:
    return bool(re.fullmatch(r"831\d{4}.*", cell.replace(" ", "")))


def fetch_html(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read().decode("utf-8", errors="replace")


def table_cells(html: str) -> list[str]:
    return [
        re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", c)).strip()
        for c in re.findall(r"<td[^>]*>(.*?)</td>", html, re.I | re.S)
    ]


def parse_seq_boarding_day(cells: list[str]) -> list[dict]:
    i = 0
    while i < len(cells):
        if (
            cells[i] == "1"
            and i + 1 < len(cells)
            and is_school_code(cells[i + 1])
        ):
            break
        i += 1

    schools: list[dict] = []
    current: dict | None = None

    while i < len(cells):
        c = cells[i]
        if (
            re.fullmatch(r"\d+", c)
            and i + 2 < len(cells)
            and is_school_code(cells[i + 1])
        ):
            if current:
                schools.append(current)
            code_raw = cells[i + 1].replace(" ", "")
            code = re.match(r"(831\d{4})", code_raw)
            current = {
                "seq": int(c),
                "official_code": code.group(1) if code else code_raw[:7],
                "name": cells[i + 2],
                "score_boarding": None,
                "score_day": None,
                "tie_break_boarding": None,
                "tie_break_day": None,
                "scope": None,
            }
            i += 3
            continue

        if current and is_category(c):
            score_raw = cells[i + 1] if i + 1 < len(cells) else ""
            tie = cells[i + 2] if i + 2 < len(cells) else ""
            nxt = cells[i + 3] if i + 3 < len(cells) else ""
            step = 3
            if "面向" in nxt:
                current["scope"] = nxt
                step = 4
            score = parse_score(score_raw)
            if c.startswith("住宿"):
                current["score_boarding"] = score
                current["tie_break_boarding"] = tie or None
            else:
                current["score_day"] = score
                current["tie_break_day"] = tie or None
            i += step
            continue

        if c.startswith("相关") or re.search(r"20(23|24)年", c):
            break
        i += 1

    if current:
        schools.append(current)
    return schools


def is_ac_scope(scope: str) -> bool:
    if "ACD" in scope:
        return False
    if "D类" in scope and "AC类" not in scope:
        return False
    return "AC类" in scope


def parse_code_score_scope(cells: list[str]) -> list[dict]:
    schools: list[dict] = []
    i = 0
    while i < len(cells) - 4:
        code = cells[i].replace(" ", "")
        if re.match(r"831\d{4}", code):
            name = cells[i + 1]
            score = parse_score(cells[i + 2])
            tie = cells[i + 3] or None
            scope = cells[i + 4]
            if is_ac_scope(scope) and score is not None:
                schools.append(
                    {
                        "official_code": re.match(r"(831\d{4})", code).group(1),
                        "name": name,
                        "score_boarding": score,
                        "score_day": score,
                        "tie_break_boarding": tie,
                        "scope": scope,
                    }
                )
            i += 5
            continue
        if cells[i].startswith("相关"):
            break
        i += 1
    for n, s in enumerate(schools, start=1):
        s["seq"] = n
    return schools


def parse_bendibao_ac(cells: list[str]) -> list[dict]:
    seen: dict[str, dict] = {}
    i = 0
    while i < len(cells) - 2:
        if cells[i] == "AC类" and cells[i + 1].isdigit():
            name = cells[i - 1] if i >= 1 else ""
            district = cells[i - 2] if i >= 2 else None
            score = int(cells[i + 1])
            key = norm_name(name)
            if key not in seen:
                seen[key] = {
                    "name": name,
                    "score_boarding": score,
                    "score_day": score,
                    "district": district,
                    "scope": "面向全市招收AC类考生",
                }
            i += 2
            continue
        i += 1
    ordered = sorted(seen.values(), key=lambda x: norm_name(x["name"]))
    for n, s in enumerate(ordered, start=1):
        s["seq"] = n
        s["official_code"] = None
    return list(ordered)


def apply_ocr_fixes(year: int, schools: list[dict]) -> None:
    if year != 2025:
        return
    for s in schools:
        if s.get("school_id") == "msxx" and s.get("score_day") == 444:
            s["score_day"] = None
        if norm_name(s["name"]) == "观澜中学(一)" and s.get("score_day") is None:
            s["score_day"] = 485
        if (
            norm_name(s["name"]) == "深圳市聚龙科学中学(一)"
            and s.get("score_day") is None
        ):
            s["score_day"] = 461


def attach_school_ids(schools: list[dict]) -> None:
    for s in schools:
        sid = SCHOOL_ID_BY_NAME.get(norm_name(s["name"]))
        if sid:
            s["school_id"] = sid


def to_output_records(schools: list[dict]) -> list[dict]:
    out = []
    for s in schools:
        rec: dict = {
            "seq": s["seq"],
            "name": s["name"],
            "score_boarding": s["score_boarding"],
            "score_day": s["score_day"],
        }
        if s.get("official_code"):
            rec["official_code"] = s["official_code"]
        if s.get("school_id"):
            rec["school_id"] = s["school_id"]
        for k in (
            "tie_break_boarding",
            "tie_break_day",
            "scope",
            "district",
        ):
            if s.get(k):
                rec[k] = s[k]
        out.append(rec)
    return out


def extract_year(year: int) -> None:
    cfg = YEAR_CONFIG[year]
    html = fetch_html(cfg["transcription_url"])
    cells = table_cells(html)

    fmt = cfg["format"]
    if fmt == "seq_boarding_day":
        schools = parse_seq_boarding_day(cells)
        method = "html_table_parse"
    elif fmt == "code_score_scope":
        schools = parse_code_score_scope(cells)
        method = "html_table_parse_single_line"
    elif fmt == "bendibao_ac":
        schools = parse_bendibao_ac(cells)
        method = "bendibao_table_parse"
    else:
        raise ValueError(f"unknown format {fmt}")

    apply_ocr_fixes(year, schools)
    attach_school_ids(schools)
    mapped = sum(1 for s in schools if s.get("school_id"))

    meta = {
        "year": year,
        "category": "AC",
        "batch": "第一批",
        "subsection": "普通高中AC类",
        "score_scale": 610,
        "official_source_url": cfg["official_url"],
        "transcription_source_url": cfg["transcription_url"],
        "source_format": "image",
        "extraction_method": method,
        "fetched_at": cfg["fetched_at"],
        "count": len(schools),
        "mapped_school_id_count": mapped,
    }
    if cfg.get("transcription_note"):
        meta["transcription_note"] = cfg["transcription_note"]

    out_path = ROOT / "data" / "scores" / f"{year}-ac-official-extracted.json"
    out_path.write_text(
        json.dumps(
            {"meta": meta, "scores": to_output_records(schools)},
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(schools)} schools ({mapped} mapped) -> {out_path}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "years",
        nargs="*",
        type=int,
        default=[2023, 2024, 2025],
        help="years to extract (default: 2023 2024 2025)",
    )
    args = parser.parse_args()
    for year in args.years:
        if year not in YEAR_CONFIG:
            raise SystemExit(f"unsupported year: {year}")
        extract_year(year)


if __name__ == "__main__":
    main()
