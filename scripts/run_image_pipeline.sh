#!/usr/bin/env bash
# 下载图片 → 视觉解析（需 Agent 读图写入 JSON）→ 入库 → 对比
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== 1. 下载各来源图片 =="
python3 scripts/download_score_images.py

echo "== 2. 抓取可自动化的 HTML 来源 =="
python3 scripts/fetch_score_sources.py

echo "== 3. 若已有 image_extractions/{year}-combined.json，写入 sources =="
if [[ -f data/scores/image_extractions/2024-combined.json ]]; then
  python3 scripts/ingest_image_extraction.py 2024 bendibao data/scores/image_extractions/2024-combined.json --method vision_image_parse
  python3 scripts/ingest_image_extraction.py 2024 szeb-manual data/scores/image_extractions/2024-combined.json --method vision_official_image
fi

echo "== 4. 补全缺失的 official_code（便于跨来源对比）==="
node scripts/enrich_source_records.mjs 2025 bendibao 2>/dev/null || true

echo "== 5. 跨来源对比 =="
node scripts/compare_score_sources.mjs

echo "完成。报告见 data/scores/reports/"
