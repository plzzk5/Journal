# 手账本

Next.js 全栈手账：界面偏纸质风格，**每篇条目对应 `journal-data/entries/` 下的一份 Markdown 文件**（含 YAML 元数据与正文）。

## Node 版本（必须满足）

Next.js 要求 **Node.js ≥ 18.17.0**。你当前若是 **18.16.0** 会无法运行，请升级，任选其一即可：

- **推荐**：到 [https://nodejs.org](https://nodejs.org) 安装 **20 LTS**（或当前 LTS），安装后重新打开终端，执行 `node -v` 确认。
- 已装 **nvm-windows** 时：在项目根目录可执行 `nvm install 20` 与 `nvm use`（本仓库已提供 `.nvmrc` 为 `20`）。

## 使用

```bash
npm install
npm run dev
```

浏览器打开 `http://localhost:3000`。需在本机长期运行 `npm run dev`（或下面的 `npm start`）以提供读写 `.md` 的接口。

## 生产构建

```bash
npm run build
npm start
```

同样在本机执行 `npm start` 即可访问；Markdown 仍写入项目目录下的 `journal-data/entries/`。

## 数据格式

单文件示例：

```markdown
---
id: "..."
title: "无标题"
createdAt: "2026-05-04T12:00:00.000Z"
updatedAt: "2026-05-04T12:00:00.000Z"
tags: []
mood: ""
location: ""
template: "daily"
---

正文支持 **Markdown**。
```
