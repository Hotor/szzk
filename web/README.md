# 志愿模拟网页

静态单页，从上级目录加载 `data/` 与 `profiles/pipi.json`。

## 启动

在项目根目录或本目录执行：

```powershell
cd E:\gang\zk\web
npx --yes serve -p 8080
```

或：

```powershell
cd E:\gang\zk
npx --yes serve -p 8080
```

浏览器访问 http://localhost:8080/web/ （若从根目录 serve）或 http://localhost:8080/ （若在 web 目录 serve）。

**不要用 `file://` 打开**，否则无法 `fetch` JSON。

### Microsoft Live Preview

1. 在 Cursor 中打开工作区 **`E:\gang\zk`（项目根，不是只打开 web 文件夹）**。
2. 对 `web/index.html` 使用 Live Preview。
3. 若仍 404：在项目根执行 `node scripts/generate_score_data.mjs`，会把 `data/`、`profiles/pipi.json` 同步到 `web/data/`、`web/profiles/`（专供预览服务器根目录在 `web/` 的情况）。
4. 预览后 **刷新页面**（Ctrl+F5）。

## 页面

| 文件 | 功能 |
|------|------|
| `index.html` | 志愿顺序、投档模拟 |
| `schools.html` | **分数线一览表**（筛选、分数带、预计命中高亮） |

## 功能（志愿模拟）

- 滑动条调整 630 分制预估分，显示与 2025 年线的线差
- 拖拽 / 上下移动排序第一批 12 个普高志愿
- 名额分配批简化模拟（需勾选「本校有名额」）
- 复制志愿清单到剪贴板

## 文件

| 文件 | 作用 |
|------|------|
| `js/score-convert.js` | 610↔630、线差文案 |
| `js/data-loader.js` | 加载 JSON |
| `js/admission-sim.js` | 统招单人模拟 |
| `js/quota-sim.js` | 名额分配模拟 |
| `js/app.js` | UI 与交互 |
