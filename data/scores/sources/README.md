# 分数线：按来源独立存放

## 原则

1. **每个信息来源单独一个 JSON**，互不覆盖、不提前合并。
2. 全部来源采集完成后，运行 `node scripts/compare_score_sources.mjs` 生成对比报告。
3. 有差异的条目在 `data/scores/adjudication/` 人工裁定后，再运行 `node scripts/generate_score_data.mjs` 生成正式 `YYYY-ac.json`。

## 目录

```
sources/
  2023/
    bendibao.json      # 自动抓取
    szeb-manual.json   # 人工对照官方图（初始可为 pending）
  2024/
    100hsl.json
    bendibao.json
    szeb-manual.json
  2025/
    100hsl.json
    bendibao.json
    szeb-manual.json
```

## 单文件 meta 字段

| 字段 | 说明 |
|------|------|
| `source_id` | 来源标识，与 `scripts/score_source_registry.json` 一致 |
| `source_url` | 该来源页面 URL |
| `official_url` | 对应年份市招考办公告（权威出处） |
| `kind` | `auto` / `manual` |
| `status` | `ok`（已采集）/ `pending`（待人工）/ `error` |
| `fetched_at` | 采集日期 |

## 命令

```bash
# 1. 抓取所有可自动化的来源
python3 scripts/fetch_score_sources.py

# 2. 对比并写报告到 data/scores/reports/
node scripts/compare_score_sources.mjs

# 3. 人工编辑 adjudication 后生成正式数据
node scripts/generate_score_data.mjs
```

## 兼容说明

旧文件 `*-ac-official-extracted.json` 已弃用，请只维护 `sources/` 下各来源文件。
