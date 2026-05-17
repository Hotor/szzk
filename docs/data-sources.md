# 数据来源与更新说明

## 官方优先

| 类型 | 来源 |
|------|------|
| 2026 中招政策 | [市教育局通知](https://szeb.sz.gov.cn/szzkw/zcwj/content/post_12687204.html) |
| 志愿填报 / 录取 | [深圳市招生考试办公室](https://szeb.sz.gov.cn/) |
| 2024 第一批录取标准 | [汇总转载](http://www.100hsl.com/zhongkao/wz_5173.html)（对照招考办公告） |

## 分数线汇总（录入用）

| 年份 | 参考页面 | 本地文件 |
|------|----------|----------|
| 2025 AC | [深圳招考办官方公告（图片）](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_12297643.html) | `data/scores/2025-ac-official-extracted.json`（提取源） → `data/scores/2025-ac.json`（生成结果） |
| 2024 AC | [100hsl 表格](http://www.100hsl.com/zhongkao/wz_5173.html) | `data/scores/2024-ac.json` |
| 2023 AC | [本地宝](https://sz.bendibao.com/edu/2023727/924125.shtm) | `data/scores/2023-ac.json` |

## 名额分配

| 类型 | 说明 | 本地文件 |
|------|------|----------|
| 控制线估算 | 三年 AC 线均值（630 换算）−20 | `data/rules/quota-control-lines-ac.json` |
| 2026 分配到校计划 | 市招考办 / 初中公布 | `data/quota/{初中校名}-2026.json` |

## 重新生成数据

```powershell
node scripts/generate_score_data.mjs
```

（需安装 Node.js；Python 脚本 `generate_score_data.py` 为可选替代。）

## 更新原则

1. 每条分数线保留 `source_url`、`fetched_at`。
2. 住宿 / 走读分列；不混写单一分数。
3. 2026 实际投档线公布后，新增 `2026-ac.json`，勿覆盖历史年。
