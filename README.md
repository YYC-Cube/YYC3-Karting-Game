# Karting Game — YYC3-Karting-Game

![YYC³ Family Banner](public/yyc3-family.png)

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

**中文** | [English](#english)

[![CI](https://github.com/YYC-Cube/YYC3-Karting-Game/actions/workflows/ci.yml/badge.svg)](https://github.com/YYC-Cube/YYC3-Karting-Game/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](package.json)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tested with Vitest](https://img.shields.io/badge/tested_with-Vitest_5-729b1b?logo=vitest&logoColor=white)](tests/smoke.test.ts)
[![Contributing](https://img.shields.io/badge/contributions-welcome-orange)](CONTRIBUTING.md)
[![Code of Conduct](https://img.shields.io/badge/code_of_conduct-required-red)](CODE_OF_CONDUCT.md)
[![Security Policy](https://img.shields.io/badge/security-policy-blueviolet)](SECURITY.md)
[![Coverage](https://img.shields.io/badge/coverage-48%25-yellow)](./vitest.config.ts) <!-- yyc3:coverage-badge -->

Night Circuit Karting 是一款完全离线的浏览器 3D 卡丁车竞速游戏：SVG 俯视赛道 + 手写 3D 软件光栅化追尾视角（`Circuit3D.tsx`），键盘操控、3 圈计时赛、WebAudio 合成引擎声。基于 React 19 + Vite 8 + Tailwind CSS 4，零游戏引擎、零额外运行时依赖。Developed by **YYC³ Team** · YYC³ (YanYuCloudCube™).

## 🌍 设计语言 · Design Language

**双语全局全维度覆盖 / Bilingual global coverage in all dimensions**

- 当前语种 / Current language：**中文 / Chinese**（默认显示 / default display）
- 副语种 / Secondary language：English
- 可安装 YYC³ 自研语言包 / Installable YYC³ self-developed i18n package：

```bash
npm i @yyc3/i18n-core
```

> @yyc3/i18n-core 是 YYC³（YanYuCloudCube）智能应用链中的国际化基础设施层，为整个生态提供多语言、AI翻译、MCP协议集成能力。它不仅是一个独立的 i18n 框架，更是 YYC³ 生态「五高五标五化五维」核心理念在国际化领域的具体落地。
>
> @yyc3/i18n-core is the i18n infrastructure layer of the YYC³ (YanYuCloudCube) intelligent application chain, providing multilingual support, AI translation and MCP protocol integration. It is not only an independent i18n framework, but also a concrete implementation of the YYC³ "Five-High, Five-Standard, Five-Transformation, Five-Dimension" core philosophy in the internationalization domain.

## 特性

- **双视角渲染**（`src/App.tsx` / `src/Circuit3D.tsx`）：SVG 图案化俯视赛道（草地/沥青/看台纹理）与 Canvas 2D 软件光栅化的 3D 追尾摄像机视角，无 WebGL、无 three.js。
- **物理与操控**：速度/转向/侧滑（slip）/刹车模型，`MAX_SPEED=272`，3 圈比赛与倒计时起步、暂停/继续、重开。
- **计时系统**：总时间、当前圈、最佳圈、每圈分段（splits）与圈速格式化（mm:ss.SSS）。
- **WebAudio 引擎声**（`src/App.tsx`）：本地 OscillatorNode 按速度调频，可选静音，无外部音频资源。
- **氛围夜景**：110 棵程序化树、场灯径向渐变、格纹终点线、暗角与绿主题（`#d9fa58`）。
- **键盘输入**：Arrow/WASD 驾驶，窗口失焦自动停车，`requestAnimationFrame` 驱动主循环。

## 快速开始

```bash
pnpm install
pnpm run dev
pnpm exec tsc --noEmit
pnpm run test
pnpm run build
```

## 架构

```mermaid
flowchart LR
    A["index.html #root → src/main.tsx"] --> B["src/App.tsx 状态机 + 俯视 SVG"]
    B --> C["src/Circuit3D.tsx 软件光栅 3D 视角"]
    B --> D["WebAudio 引擎声"]
    E["keydown/keyup 事件"] --> B
```

| 模块 | 职责 |
| --- | --- |
| `index.html` | 挂载点（`#root`） |
| `src/main.tsx` | React 19 StrictMode 入口 |
| `src/App.tsx` | 游戏状态机（ready/countdown/running/paused/finished）、俯视 SVG 赛道、输入与音频 |
| `src/Circuit3D.tsx` | 顶点/面片 3D 引擎：几何构建、透视投影、画家算法排序、Canvas 2D 光栅化 |
| `src/index.css` | Tailwind CSS 4 样式 |
| `tests/smoke.test.ts` | 基线冒烟测试（挂载点与包名校验） |

## 安全与隐私

- 完全离线：无账号、无后端、无网络请求、无追踪；成绩仅存会话内存。
- 音效由本地 WebAudio 振荡器实时合成，无外部资源加载。
- 无本地存储写入，刷新即重置。

## 文档

<!-- yyc3:dev-docs -->
> 📘 开发者文档：[目录索引](./docs/yyc3-karting-game/README.md) · [架构说明](./docs/yyc3-karting-game/yyc3-karting-game-架构说明.md) · [快速开始与构建测试](./docs/yyc3-karting-game/yyc3-karting-game-快速开始-构建测试.md) · [发布运维与 FAQ](./docs/yyc3-karting-game/yyc3-karting-game-发布运维-FAQ.md) · [文档总索引](./docs/README.md)


| 文档 | 说明 |
| --- | --- |
| [English](#english) | English README |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 贡献指南 |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | 社区行为准则 |
| [SECURITY.md](SECURITY.md) | 安全政策 |
| [docs/logs](docs/logs) | 会话日志 |

## 许可证

MIT — 见 [LICENSE](LICENSE)。

---

## English

Night Circuit Karting is a fully offline browser 3D kart racer: an SVG overhead track plus a hand-written software-rasterized 3D chase camera (`Circuit3D.tsx`), keyboard controls, a 3-lap timed race, and WebAudio synthesized engine sound. Built with React 19 + Vite 8 + Tailwind CSS 4 — no game engine, no extra runtime dependencies. Developed by **YYC³ Team** · YYC³ (YanYuCloudCube™).

### Features

- **Dual-view rendering** (`src/App.tsx` / `src/Circuit3D.tsx`): patterned SVG overhead track (grass/asphalt/stands textures) and a Canvas 2D software-rasterized 3D chase camera — no WebGL, no three.js.
- **Physics & handling**: speed / steering / slip / braking model, `MAX_SPEED=272`, 3-lap race with countdown start, pause/resume, restart.
- **Timing system**: total time, current lap, best lap, per-lap splits, and mm:ss.SSS formatting.
- **WebAudio engine sound** (`src/App.tsx`): a local OscillatorNode pitched by speed with optional mute — no external audio assets.
- **Night atmosphere**: 110 procedural trees, radial-gradient floodlights, checkered finish line, vignette, and a `#d9fa58` accent.
- **Keyboard input**: Arrow/WASD driving; the kart auto-stops when the window loses focus; `requestAnimationFrame` drives the main loop.

### Quick Start

```bash
pnpm install
pnpm run dev
pnpm exec tsc --noEmit
pnpm run test
pnpm run build
```

### Architecture

```mermaid
flowchart LR
    A["index.html #root → src/main.tsx"] --> B["src/App.tsx state machine + SVG overhead"]
    B --> C["src/Circuit3D.tsx software-raster 3D view"]
    B --> D["WebAudio engine sound"]
    E["keydown/keyup events"] --> B
```

### Security / Privacy

- Fully offline: no accounts, no backend, no network requests, no tracking; lap times stay in session memory.
- Sound is synthesized locally with WebAudio oscillators — nothing is fetched.
- No localStorage writes; refreshing resets the race.

### License

MIT — see [LICENSE](LICENSE).

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
