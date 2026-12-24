---
file: yyc3-karting-game-架构说明.md
title: YYC³ YYC3-Karting-Game 架构说明 — 模块 · 依赖 · 构建链路
description: YYC3-Karting-Game 架构说明与模块地图
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-25
updated: 2026-12-25
status: stable
tags: [architecture, developer-docs, yyc3-karting-game]
category: technical
language: zh-CN
audience: developers
complexity: intermediate
project: yyc3-karting-game
phase: development
---


# YYC³ YYC3-Karting-Game 架构说明 — 模块 · 依赖 · 构建链路

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 核心理念

**五高架构**：高可用 | 高性能 | 高安全 | 高扩展 | 高智能
**五标体系**：标准化 | 规范化 | 自动化 | 可视化 | 智能化
**五化转型**：流程化 | 数字化 | 生态化 | 工具化 | 服务化
**五维评估**：时间维 | 空间维 | 属性维 | 事件维 | 关联维

---

## 一、项目定位

- **仓库**：`YYC3-Karting-Game`
- **包名 / 项目小写标识**：`yyc3-karting-game`
- **版本**：`1.0.0`
- **简介**：Race karts around a track in an exciting, easy-to-play game for players seeking a quick burst of arcade-style fun.
- **部署域名**：`karting.yyc3.fun`

## 二、技术栈

| 层 | 技术 | 版本 | 说明 |
| --- | --- | --- | --- |
| UI 框架 | React | `^19.0.0` | 函数组件 + Hooks |
| 构建工具 | Vite | `^8.1.7` | 开发 / 构建 / 预览 |
| 语言 | TypeScript | `^5.7.0` | 严格类型检查 |
| 样式 | Tailwind CSS | `^4.0.0` | 原子化 CSS |
| 单元测试 | Vitest | `5.0.3` | 单元 / 组件测试 |
| 覆盖率 | @vitest/coverage-v8 | `5.0.3` | V8 覆盖率 |

## 三、目录结构

| 路径 | 类型 | 说明 |
| --- | --- | --- |
| `src/App.tsx` | 文件 | 源码文件 |
| `src/Circuit3D.tsx` | 文件 | 源码文件 |
| `src/index.css` | 文件 | 源码文件 |
| `src/main.tsx` | 文件 | 源码文件 |
| `scripts/` | 目录 | 工程 / 资源目录 |
| `tests/` | 目录 | 工程 / 资源目录 |
| `public/` | 目录 | 静态资源与站点元数据：`CNAME, yyc3-family.png, yyc3-icons` |

## 四、模块地图

| 路径 | 规模 | 关键文件 |
| --- | --- | --- |
| `src/App.tsx` | 文件 | `src/App.tsx` |
| `src/Circuit3D.tsx` | 文件 | `src/Circuit3D.tsx` |
| `src/index.css` | 文件 | `src/index.css` |
| `src/main.tsx` | 文件 | `src/main.tsx` |

## 五、架构可视化

```mermaid
flowchart TD
    Browser["浏览器 / 用户"] --> HTML["index.html"]
    HTML --> Entry["src/main.tsx"]
    Entry --> M0["src/App.tsx"]
    Entry --> M1["src/Circuit3D.tsx"]
    Entry --> M2["src/index.css"]
    Tests["测试与检查<br/>Vitest / tsc / build"] -.-> Entry
```

### 构建与验证链路

- 开发入口：`vite`
- 构建命令：`vite build`
- 类型检查：`npx tsc --noEmit`
- 测试命令：`vitest run`

- 浏览器从 `index.html` 加载入口模块，由 React 渲染单页应用；构建产物输出到 `dist/`（Vite 默认）。

### 测试覆盖范围

共发现 2 个测试文件：

- `tests/app.component.test.tsx`
- `tests/smoke.test.ts`

## 设计语言

**双语全局全维度覆盖 / Bilingual global coverage in all dimensions**

- 当前语种 / Current language：**中文 / Chinese**（默认显示 / default display）
- 副语种 / Secondary language：English
- 可安装 YYC³ 自研语言包：`npm i @yyc3/i18n-core`
- `@yyc3/i18n-core` 是 YYC³（YanYuCloudCube）智能应用链中的国际化基础设施层，为整个生态提供多语言、AI翻译、MCP协议集成能力。它不仅是一个独立的 i18n 框架，更是 YYC³ 生态「五高五标五化五维」核心理念在国际化领域的具体落地。

## 全端图标

全链路（含 Web 标签 favicon）统一使用 `public/yyc3-icons`：

| 端 | 路径 |
| --- | --- |
| Web favicon | `public/yyc3-icons/favicon/favicon.ico`、`favicon-{16,32,48,96}x{...}.png` |
| Web 多尺寸 / apple-touch | `public/yyc3-icons/web/favicon-{16,32,48,64,128,180,192,256,512}.png` |
| iOS | `public/yyc3-icons/ios/AppIcon.appiconset/` |
| Android | `public/yyc3-icons/android/mipmap-*/ic_launcher.png` |
| macOS / Windows / tvOS / watchOS | `public/yyc3-icons/{macos,windows,tvos,watchos}/` |

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| --- | --- | --- | --- |
| v1.0.0 | 2026-12-25 | 初版：项目架构说明、模块地图与图标/i18n 链路 | YYC³ Team |

---

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
