# 皮皮 · 2026 深圳中考志愿填报

家庭自用项目：沉淀深圳中考录取规则、近年高中录取分数线，并基于模考成绩辅助制定与模拟志愿填报。

**重要说明**：本项目非官方工具，数据来源于公开报道与招考办公告，填报请以 [深圳市招生考试办公室](https://szeb.sz.gov.cn/) 及学校通知为准。

## 关键时间（2026）

| 事项 | 时间 |
|------|------|
| 网上填报志愿 | 5月23日—6月1日 |
| 中考笔试 | 6月26—28日 |

## 目录结构

```
docs/           规则说明、数据来源、志愿方案
data/           学校、分数线、政策、名额分配（JSON）
profiles/       皮皮成绩与约束
scripts/        分数换算与数据生成
web/            本地志愿模拟页（静态）
```

## 快速开始

### 查看规则与方案

- [2026 录取规则摘要](docs/2026-rules.md)
- [志愿方案（均衡 / 进取 / 稳妥）](docs/plans/)

### 更新皮皮成绩

编辑 [`profiles/pipi.json`](profiles/pipi.json)，填写模考总分与各科成绩。

### 运行本地模拟页

需通过 HTTP 访问（浏览器 `fetch` 无法直接读本地文件路径）：

```powershell
cd E:\gang\zk\web
npx --yes serve -p 8080
```

浏览器打开 http://localhost:8080（志愿模拟）或 http://localhost:8080/schools.html（分数线表，详见 [web/README.md](web/README.md)）

### 推送到 GitHub 后在线浏览（推荐）

已配置 [GitHub Actions](.github/workflows/pages.yml)，把静态站发布到 **GitHub Pages**。

1. 将仓库推到 GitHub（默认分支 `main` 或 `master`）。
2. 打开仓库 **Settings → Pages → Build and deployment**，将 **Source** 设为 **GitHub Actions**（不要选 “Deploy from branch”）。
3. 推送后等 Actions 里 `Deploy web to GitHub Pages` 跑绿。
4. 在 **Settings → Pages** 查看站点地址，一般为：
   - `https://<你的用户名>.github.io/<仓库名>/`
5. 在浏览器打开：
   - 志愿模拟：`.../<仓库名>/index.html` 或 `.../<仓库名>/`
   - 分数线表：`.../<仓库名>/schools.html`

说明：`web/data` 在本地被 `.gitignore` 忽略，但 CI 会在发布前执行 `node scripts/generate_score_data.mjs` 自动生成，无需把镜像数据提交进 Git。

**私有仓库**：免费版 GitHub Pages 仅支持公开仓库；私有库需 GitHub Pro，或改用 [Cloudflare Pages](https://pages.cloudflare.com/) / [Netlify](https://www.netlify.com/) 连接同一仓库（同样选发布目录 `web`，构建命令填 `node ../scripts/generate_score_data.mjs` 或把构建根设为仓库根）。

### 重新生成分数线 JSON（含 630 换算）

```powershell
node scripts/generate_score_data.mjs
```

## 分数换算

2023—2025 年录取线为 **610 分制**；2026 年中考总分为 **630 分**。跨年对比与名额分配控制线估算使用：

`score_630 = round(score_610 × 630 / 610)`

## 数据更新日志

| 日期 | 说明 |
|------|------|
| 2026-05-17 | 项目初始化；录入主要公办高中 2023—2025 AC 类第一批分数线 |
