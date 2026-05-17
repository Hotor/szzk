#!/usr/bin/env python3
"""从内置表生成 schools.json 与 2023—2025 AC 类分数线 JSON。"""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path

from convert_scores import equiv_object, to_630

ROOT = Path(__file__).resolve().parents[1]
FETCHED = date.today().isoformat()
SOURCE_2024 = "http://www.100hsl.com/zhongkao/wz_5173.html"
SOURCE_2023 = "https://sz.bendibao.com/edu/2023727/924125.shtm"
SOURCE_2025 = "https://www.zsfsx.com/post/1688.html"

SCHOOLS = [
    {"id": "szms", "name": "深圳中学", "type": "公办普高", "tier": "四大", "district": "罗湖", "admission_categories": ["AC"], "boarding": True},
    {"id": "szsy", "name": "深圳实验学校（高中部）", "type": "公办普高", "tier": "四大", "district": "南山", "admission_categories": ["AC"], "boarding": True},
    {"id": "szgz", "name": "深圳市高级中学中心校区", "type": "公办普高", "tier": "四大", "district": "福田", "admission_categories": ["AC"], "boarding": True},
    {"id": "szwgy", "name": "深圳外国语学校", "type": "公办普高", "tier": "四大", "district": "盐田", "admission_categories": ["AC"], "boarding": True},
    {"id": "hlzx", "name": "红岭中学", "type": "公办普高", "tier": "八大", "district": "福田", "admission_categories": ["AC"], "boarding": True},
    {"id": "bazx", "name": "宝安中学（集团）高中部", "type": "公办普高", "tier": "八大", "district": "宝安", "admission_categories": ["AC"], "boarding": True},
    {"id": "yczx", "name": "育才中学", "type": "公办普高", "tier": "八大", "district": "南山", "admission_categories": ["AC"], "boarding": True},
    {"id": "sdfs", "name": "深圳大学附属中学", "type": "公办普高", "tier": "八大", "district": "南山", "admission_categories": ["AC"], "boarding": True},
    {"id": "kxgd", "name": "深圳科学高中", "type": "公办普高", "tier": "十大", "district": "龙岗", "admission_categories": ["AC"], "boarding": True},
    {"id": "bjsdfz", "name": "北京师范大学南山附属学校", "type": "公办普高", "tier": "区属重点", "district": "南山", "admission_categories": ["AC"], "boarding": True},
    {"id": "nswgy", "name": "南山外国语学校（集团）高级中学", "type": "公办普高", "tier": "十大", "district": "南山", "admission_categories": ["AC"], "boarding": True},
    {"id": "nfkd", "name": "南方科技大学附属中学", "type": "公办普高", "tier": "十大", "district": "宝安", "admission_categories": ["AC"], "boarding": True},
    {"id": "desy", "name": "深圳市第二高级中学", "type": "公办普高", "tier": "区属重点", "district": "南山", "admission_categories": ["AC"], "boarding": True},
    {"id": "lcgz", "name": "龙城高级中学", "type": "公办普高", "tier": "区属重点", "district": "龙岗", "admission_categories": ["AC"], "boarding": True},
    {"id": "cyzx", "name": "翠园中学", "type": "公办普高", "tier": "区属重点", "district": "罗湖", "admission_categories": ["AC"], "boarding": True},
    {"id": "desy2", "name": "深圳市第二实验学校", "type": "公办普高", "tier": "区属重点", "district": "罗湖", "admission_categories": ["AC"], "boarding": True},
    {"id": "hqzx", "name": "华侨城高级中学", "type": "公办普高", "tier": "区属重点", "district": "南山", "admission_categories": ["AC"], "boarding": True},
    {"id": "ntzx", "name": "南头中学", "type": "公办普高", "tier": "区属重点", "district": "南山", "admission_categories": ["AC"], "boarding": True},
    {"id": "xazx", "name": "新安中学（集团）高中部", "type": "公办普高", "tier": "区属重点", "district": "宝安", "admission_categories": ["AC"], "boarding": True},
    {"id": "deyw", "name": "深圳第二外国语学校", "type": "公办普高", "tier": "区属重点", "district": "龙华", "admission_categories": ["AC"], "boarding": True},
    {"id": "szgzdx", "name": "深圳市高级中学东校区", "type": "公办普高", "tier": "区属重点", "district": "坪山", "admission_categories": ["AC"], "boarding": True},
    {"id": "gdss", "name": "广东实验中学深圳学校", "type": "公办普高", "tier": "区属重点", "district": "龙岗", "admission_categories": ["AC"], "boarding": True},
    {"id": "kxgdlg", "name": "深圳科学高中龙岗分校", "type": "公办普高", "tier": "区属重点", "district": "龙岗", "admission_categories": ["AC"], "boarding": True},
    {"id": "szsygm", "name": "深圳实验学校光明高中部", "type": "公办普高", "tier": "区属重点", "district": "光明", "admission_categories": ["AC"], "boarding": True},
    {"id": "rdzx", "name": "人大附中深圳学校", "type": "公办普高", "tier": "区属重点", "district": "大鹏", "admission_categories": ["AC"], "boarding": True},
    {"id": "lhgj", "name": "龙华高级中学", "type": "公办普高", "tier": "区属重点", "district": "龙华", "admission_categories": ["AC"], "boarding": True},
    {"id": "hszx", "name": "红山中学", "type": "公办普高", "tier": "区属重点", "district": "龙华", "admission_categories": ["AC"], "boarding": True},
    {"id": "szwgylh", "name": "深圳外国语学校龙华高中部", "type": "公办普高", "tier": "区属重点", "district": "龙华", "admission_categories": ["AC"], "boarding": True},
    {"id": "ftzx", "name": "福田中学", "type": "公办普高", "tier": "区属", "district": "福田", "admission_categories": ["AC"], "boarding": True},
    {"id": "pgzx", "name": "平冈中学", "type": "公办普高", "tier": "区属", "district": "龙岗", "admission_categories": ["AC"], "boarding": True},
    {"id": "bjzx", "name": "布吉中学", "type": "公办普高", "tier": "保底公办", "district": "龙岗", "admission_categories": ["AC"], "boarding": False, "notes": "近年公办普高较低分段参考"},
    {"id": "msxx", "name": "深圳市美术学校", "type": "公办普高", "tier": "艺术", "district": "罗湖", "admission_categories": ["AC"], "boarding": True, "notes": "艺术类需校考，分数线仅供参考"},
]

# (school_id, score or (boarding, day)) per year — 610 scale
SCORES_2023 = {
    "szms": 574, "szsy": 573, "szwgy": 572, "szgz": 572, "hlzx": 569, "bazx": 568,
    "yczx": 567, "sdfs": 567, "kxgd": 565, "bjsdfz": 563, "nswgy": 561, "nfkd": 561,
    "desy": 561, "lcgz": 560, "cyzx": 559, "desy2": 558, "hqzx": 547, "ntzx": 549,
    "xazx": 554, "deyw": 541, "szgzdx": 554, "gdss": 554, "kxgdlg": 552, "szsygm": 557,
    "rdzx": 556, "lhgj": 557, "hszx": 544, "szwgylh": 555, "ftzx": 538, "pgzx": 519,
    "bjzx": 456, "msxx": 472,
}

SCORES_2024 = {
    "szms": 567, "szsy": 567, "szwgy": 565, "szgz": 565, "hlzx": 560, "bazx": 559,
    "yczx": 559, "sdfs": 558, "kxgd": 555, "bjsdfz": 556, "nswgy": 551, "nfkd": 549,
    "desy": 551, "lcgz": 539, "cyzx": 548, "desy2": 548, "hqzx": 530, "ntzx": 533,
    "xazx": 540, "deyw": 523, "szgzdx": 541, "gdss": 542, "kxgdlg": 538, "szsygm": 543,
    "rdzx": 554, "lhgj": 547, "hszx": 544, "szwgylh": 543, "ftzx": 523, "pgzx": 510,
    "bjzx": 450, "msxx": 442,
}

# 2025: many schools split boarding/day — use boarding as primary score
SCORES_2025 = {
    "szms": (574, 570), "szsy": (570, 569), "szgz": (569, 568), "szwgy": (568, 566),
    "hlzx": (565, 564), "bazx": (564, 562), "yczx": (562, 560), "sdfs": (561, 559),
    "kxgd": (560, 558), "bjsdfz": (558, 556), "nswgy": (556, 554), "nfkd": (556, 552),
    "desy": (554, 552), "lcgz": (550, 548), "cyzx": (551, 549), "desy2": (548, 546),
    "hqzx": (532, 530), "ntzx": (531, 529), "xazx": (542, 540), "deyw": (525, 523),
    "szgzdx": (540, 538), "gdss": (541, 539), "kxgdlg": (537, 535), "szsygm": (541, 539),
    "rdzx": (548, 546), "lhgj": (545, 543), "hszx": (542, 540), "szwgylh": (540, 538),
    "ftzx": (521, 519), "pgzx": (508, 506), "bjzx": (462, 462), "msxx": (459, 459),
}


def make_record(school_id: str, year: int, val, source: str) -> dict:
    rec: dict = {
        "school_id": school_id,
        "year": year,
        "category": "AC",
        "batch": "第一批",
        "score_scale": 610,
        "source_url": source,
        "fetched_at": FETCHED,
    }
    if isinstance(val, tuple):
        rec["score_boarding"] = val[0]
        rec["score_day"] = val[1]
    else:
        rec["score"] = val
        rec["score_boarding"] = val
    rec["score_630_equiv"] = equiv_object(rec)
    return rec


def year_file(year: int, mapping: dict, source: str) -> list:
    return [make_record(sid, year, v, source) for sid, v in sorted(mapping.items())]


def main() -> None:
    (ROOT / "data" / "schools").mkdir(parents=True, exist_ok=True)
    (ROOT / "data" / "scores").mkdir(parents=True, exist_ok=True)

    schools_out = {
        "meta": {"updated_at": FETCHED, "count": len(SCHOOLS)},
        "schools": SCHOOLS,
    }
    (ROOT / "data" / "schools" / "schools.json").write_text(
        json.dumps(schools_out, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    for year, mapping, src in [
        (2023, SCORES_2023, SOURCE_2023),
        (2024, SCORES_2024, SOURCE_2024),
        (2025, SCORES_2025, SOURCE_2025),
    ]:
        path = ROOT / "data" / "scores" / f"{year}-ac.json"
        data = {
            "meta": {
                "year": year,
                "category": "AC",
                "batch": "第一批",
                "score_scale": 610,
                "source_note": src,
                "fetched_at": FETCHED,
                "count": len(mapping),
            },
            "scores": year_file(year, mapping, src),
        }
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Wrote {path}")


if __name__ == "__main__":
    main()
