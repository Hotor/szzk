# 数据来源与更新说明

## 官方优先

| 类型 | 来源 |
|------|------|
| 2026 中招政策 | [市教育局通知](https://szeb.sz.gov.cn/szzkw/zcwj/content/post_12687204.html) |
| 志愿填报 / 录取 | [深圳市招生考试办公室](https://szeb.sz.gov.cn/) |
| 2023 第一批录取标准 | [招考办公告（图片）](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_10741856.html) |
| 2024 第一批录取标准 | [招考办公告（图片）](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_11470299.html) |
| 2025 第一批录取标准 | [招考办公告（图片）](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_12297643.html) |

## 分数线汇总（分来源采集 → 对比 → 裁定）

**流程**：各来源独立 JSON → `compare_score_sources` 出差异报告 → 人工 `adjudication` → `generate_score_data` 写正式 `YYYY-ac.json`。

| 年份 | 官方公告 | 可自动抓取 | 需人工（图片） | 来源目录 |
|------|----------|------------|----------------|----------|
| 2025 AC | [post_12297643](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_12297643.html) | [100hsl](http://www.100hsl.com/zhongkao/wz_7419.html) | 本地宝、[官方图](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_12297643.html) | `sources/2025/` |
| 2024 AC | [post_11470299](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_11470299.html) | [100hsl](http://www.100hsl.com/zhongkao/wz_5173.html) | 本地宝、官方图 | `sources/2024/` |
| 2023 AC | [post_10741856](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_10741856.html) | [本地宝 HTML 表](https://sz.bendibao.com/edu/2023727/924125.shtm) | 官方图 | `sources/2023/` |

```bash
# 图片流水线（下载 → Agent/子代理读图 → 入库 → 对比）
bash scripts/run_image_pipeline.sh

python3 scripts/fetch_score_sources.py --migrate-legacy   # 首次迁移旧 extracted
python3 scripts/fetch_score_sources.py                    # 抓取/刷新各 HTML 来源
node scripts/compare_score_sources.mjs                    # 对比 → reports/
node scripts/enrich_source_records.mjs 2025 bendibao      # 缺代码时按校名对齐
# 编辑 data/scores/adjudication/{year}-ac.json 后：
node scripts/generate_score_data.mjs                      # 生成 YYYY-ac.json
```

图片缓存目录：`data/scores/images/{year}/{source_id}/`。2024 年招考办公告图已由本地宝转载（`news/20247/27/*.png`），可用视觉模型逐页解析后写入 `image_extractions/` 再 `ingest_image_extraction.py`。

对比报告：`data/scores/reports/{year}-ac-sources-diff.md`。来源注册表：`scripts/score_source_registry.json`。

## 名额分配

| 类型 | 说明 | 本地文件 |
|------|------|----------|
| 控制线估算 | 三年 AC 线均值（630 换算）−20 | `data/rules/quota-control-lines-ac.json` |
| 2026 分配到校计划 | 市招考办 / 初中公布 | `data/quota/{初中校名}-2026.json` |

## 重新生成数据

```bash
python3 scripts/extract_ac_official.py
node scripts/generate_score_data.mjs
```

（需安装 Node.js；Python 脚本 `generate_score_data.py` 为可选替代。）

## 更新原则

1. 每条分数线保留 `source_url`、`fetched_at`。
2. 住宿 / 走读分列；不混写单一分数。
3. 2026 实际投档线公布后，新增 `2026-ac.json`，勿覆盖历史年。
