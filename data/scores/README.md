# 录取分数线数据说明

## 分来源采集（推荐）

各信息来源独立存放在 `sources/{year}/{source_id}.json`，对比报告在 `reports/`，人工裁定在 `adjudication/`。详见 [sources/README.md](sources/README.md)。

正式合并结果仍为 `YYYY-ac.json`（由 `node scripts/generate_score_data.mjs` 在裁定后生成）。

## 文件命名

- `YYYY-ac.json`：Y 年第一批（或汇总）**AC 类**公办/目标普高录取线
- 若需 D 类，另建 `YYYY-d.json`

## 单条记录字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `school_id` | string | 对应 `data/schools/schools.json` 中的 `id` |
| `year` | number | 录取年份 |
| `category` | string | `AC` / `D` / `ACD` |
| `batch` | string | 通常 `第一批` |
| `score_boarding` | number? | 住宿生录取线（610 分制原始分） |
| `score_day` | number? | 走读生录取线；若仅公布一条则与住宿相同或只填其一 |
| `score` | number? | 未区分住宿/走读时的单一分数线 |
| `score_scale` | number | 原始分制，2023—2025 为 `610` |
| `score_630_equiv` | object | 换算后的 630 分制，键同 `score_*` |
| `source_url` | string | 数据来源 |
| `fetched_at` | string | 录入日期 ISO |

## 名额分配控制线（估算）

对某校 AC 类：`avg(2023,2024,2025 录取线_630) - 20`

详见 `scripts/quota_control_line.py` 与 `web/js/score-convert.js`。
