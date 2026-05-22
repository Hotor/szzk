#!/usr/bin/env python3
"""下载分数线相关图片到 data/scores/images/{year}/{source}/"""
from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = json.loads(
    (Path(__file__).parent / "score_source_registry.json").read_text(encoding="utf-8")
)
IMAGES_ROOT = ROOT / "data" / "scores" / "images"

# 页面内嵌的官方表切片（招考办水印）
EXTRA_IMAGES = {
    (2025, "bendibao"): [
        "https://imgbdb4.bendibao.com/szbdb/edu/20263/20/2026320135546_28162.jpg",
        "https://imgbdb4.bendibao.com/szbdb/edu/20263/20/2026320135615_49224.jpg",
        "https://imgbdb4.bendibao.com/szbdb/edu/20263/20/2026320141049_90343.png",
        "https://imgbdb4.bendibao.com/szbdb/edu/20263/20/2026320141050_35613.png",
        "https://imgbdb4.bendibao.com/szbdb/edu/20263/20/2026320141050_91193.png",
        "https://imgbdb4.bendibao.com/szbdb/edu/20263/20/2026320141050_52535.png",
        "https://imgbdb4.bendibao.com/dazheimg/20257/17/2025717095929_72152.png",
    ],
    (2024, "bendibao"): [
        f"https://imgbdb4.bendibao.com/szbdb/news/20247/27/{name}"
        for name in [
            "2024727102422_40442.png",
            "2024727102423_23668.png",
            "2024727102423_60035.png",
            "2024727102424_12043.png",
            "2024727102424_95673.png",
            "2024727102425_24207.png",
            "2024727102425_55696.png",
            "2024727102426_20814.png",
            "2024727102426_43174.png",
            "2024727102426_81805.png",
            "2024727102427_13497.png",
            "2024727102427_53374.png",
            "2024727102428_23813.png",
            "2024727102428_35377.png",
        ]
    ],
    (2025, "100hsl"): [
        "http://mym.100hsl.com/file/gzpeitu/big/551814217454069.jpg",
        "http://www.100hsl.com/file/gzpeitu/small/112066287237139.jpg",
        "http://www.100hsl.com/file/gzpeitu/small/232664864105878.jpg",
        "http://www.100hsl.com/file/gzpeitu/small/93849230401673.jpg",
    ],
}


def fetch_html(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read().decode("utf-8", errors="replace")


def find_images(html: str, base_url: str) -> list[str]:
    urls = re.findall(
        r'(?:src|data-echo)=["\']([^"\']+\.(?:jpg|jpeg|png|gif|JPG))',
        html,
        re.I,
    )
    out: list[str] = []
    for u in urls:
        if u.startswith("//"):
            u = "https:" + u
        elif u.startswith("/"):
            u = urljoin(base_url, u)
        elif not u.startswith("http"):
            u = urljoin(base_url, u)
        if "bendibao.com" in u or "100hsl.com" in u or "szeb.sz.gov.cn" in u:
            if any(x in u.lower() for x in [".jpg", ".jpeg", ".png", ".gif"]):
                out.append(u)
    return list(dict.fromkeys(out))


def download(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        dest.write_bytes(resp.read())


def manifest_path(year: int, source_id: str) -> Path:
    return IMAGES_ROOT / str(year) / source_id / "manifest.json"


def main() -> None:
    for year_str, year_cfg in REGISTRY["years"].items():
        year = int(year_str)
        for src in year_cfg["sources"]:
            sid = src["id"]
            urls = list(EXTRA_IMAGES.get((year, sid), []))
            if src["kind"] == "auto" and src["url"]:
                try:
                    html = fetch_html(src["url"])
                    urls.extend(find_images(html, src["url"]))
                except Exception as e:
                    print(f"WARN fetch {year}/{sid}: {e}")
            urls = list(dict.fromkeys(urls))
            if not urls:
                continue
            dest_dir = IMAGES_ROOT / str(year) / sid
            manifest = {"year": year, "source_id": sid, "images": []}
            for url in urls:
                name = url.split("/")[-1].split("?")[0]
                path = dest_dir / name
                try:
                    download(url, path)
                    manifest["images"].append({"url": url, "file": str(path.relative_to(ROOT))})
                    print(f"OK {year}/{sid}/{name}")
                except Exception as e:
                    print(f"FAIL {url}: {e}")
            manifest_path(year, sid).write_text(
                json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )


if __name__ == "__main__":
    main()
