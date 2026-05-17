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

## 功能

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
