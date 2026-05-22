# 人工裁定（AC 类第一批）

对比报告见 `data/scores/reports/`。有分歧时在本目录新增或编辑：

- `2023-ac.json`
- `2024-ac.json`
- `2025-ac.json`

## 文件结构

```json
{
  "meta": {
    "year": 2025,
    "category": "AC",
    "status": "approved",
    "updated_at": "2026-05-18",
    "reviewer_note": "全家核对官方图后确认"
  },
  "decisions": [
    {
      "school_id": "szms",
      "name": "深圳中学(一)",
      "score_boarding": 574,
      "score_day": 570,
      "resolved_from": "100hsl",
      "note": "与 szeb-manual 一致"
    }
  ]
}
```

- `status`: `draft`（未定稿，generate 脚本会警告并暂用默认来源）/ `approved`（定稿，写入 `YYYY-ac.json`）
- 仅需列出**有争议或需说明**的校；未列出的校在 `approved` 时由脚本按 `default_source_id`（见 meta）自动填充。

定稿后执行：`node scripts/generate_score_data.mjs`
