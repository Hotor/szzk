# 数据来源与更新说明

## 官方优先

| 类型 | 来源 |
|------|------|
| 2026 中招政策 | [市教育局通知](https://szeb.sz.gov.cn/szzkw/zcwj/content/post_12687204.html) |
| 志愿填报 / 录取 | [深圳市招生考试办公室](https://szeb.sz.gov.cn/) |
| 2023 第一批录取标准 | [招考办公告（图片）](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_10741856.html) |
| 2024 第一批录取标准 | [招考办公告（图片）](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_11470299.html) |
| 2025 第一批录取标准 | [招考办公告（图片）](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_12297643.html) |

## 分数线汇总（录入用）

| 年份 | 官方公告 | 转载解析源 | 本地文件 |
|------|----------|------------|----------|
| 2025 AC | [post_12297643](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_12297643.html) | [100hsl wz_7419](http://www.100hsl.com/zhongkao/wz_7419.html)（88 校，含住宿/走读） | `2025-ac-official-extracted.json` → `2025-ac.json` |
| 2024 AC | [post_11470299](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_11470299.html) | [100hsl wz_5173](http://www.100hsl.com/zhongkao/wz_5173.html)（88 校 AC 单线/代码） | `2024-ac-official-extracted.json` → `2024-ac.json` |
| 2023 AC | [post_10741856](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_10741856.html) | [本地宝](https://sz.bendibao.com/edu/2023727/924125.shtm)（84 校 AC 单线；官方图为准） | `2023-ac-official-extracted.json` → `2023-ac.json` |

重新抓取：`python3 scripts/extract_ac_official.py`，再 `node scripts/generate_score_data.mjs`。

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
