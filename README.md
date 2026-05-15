# SHOU Aquatic Campus Galgame Demo

非官方 fan/prototype 项目：一个以上海海洋主题校园幻想为灵感的浏览器 Galgame demo。故事内容、角色定义和渲染器分离，普通网页路线 `/game` 与 360°/WebXR 预览路线 `/vr` 共用同一份 JSON 内容和状态机。

## Local Setup

本项目使用 Pixi 管理 Node 环境与任务，npm 管理前端包。

```bash
pixi run install
pixi run dev
```

默认开发地址是 `http://127.0.0.1:5173/`。

## Scripts

```bash
pixi run dev
pixi run typecheck
pixi run test
pixi run validate-content
pixi run build
pixi run preview
```

等价的 npm 脚本也保留在 `package.json` 中。

## Content Editing Guide

核心内容位于：

- `src/content/game.config.json`
- `src/content/characters.json`
- `src/content/chapters/prologue.json`
- `src/content/chapters/chapter1.json`
- `src/content/chapters/chapter2.json`
- `src/content/chapters/chapter3.json`
- `src/content/chapters/chapter4.json`

编辑故事时只改 JSON，不需要改 React 或 three.js。每个章节由 `line`、`choice`、`event`、`ending` 节点组成。`speaker` 使用角色 ID，旁白使用 `narrator`。角色表里的 `expressions` 决定可用表情 ID。`next` 默认跳到当前章节节点；跨章节跳转使用 `chapterId:nodeId`，例如 `chapter1:c101`。

## JSON Schema Overview

Zod schema 位于 `src/engine/schema.ts`，校验内容包括：

- 配置、角色、章节和节点结构
- 角色年龄必须为 18+
- choice 至少有一个选项
- line / event / ending 节点类型字段

跨节点引用、说话人、表情 ID 等关系校验在 `src/tests/contentValidation.test.ts` 中覆盖。

## Asset Naming Guide

静态资源放在 `public/assets/`：

- `panoramas/{backgroundId}.jpg` or mapped JPG files in `src/engine/assetResolver.ts`
- `characters/{characterId}/{expression}.webp`
- `voice/{characterId}/{voiceFile}`
- `bgm/{bgmId}.mp3`
- `sfx/{sfxId}.mp3`

当前版本使用 Wikimedia Commons 开放授权校园照片、AI 生成角色 WebP 立绘和空音频目录。缺失音频不会中断游戏。照片授权信息见 `public/assets/panoramas/ATTRIBUTION.md`。

## Web Route Controls

`/game` 支持：

- 点击对白框、`Space` 或 `Enter` 推进
- 数字键选择分支
- `Esc` 打开设置
- Auto、Skip、Log、Settings、Restart 控件
- 可关闭动态背景，音量设置保存到本地

## VR Route Notes

`/vr` 使用 three.js：

- 全景球体显示同一背景资产
- 角色以 billboard 形式放置在相机前方
- 普通浏览器可拖拽查看 360° 场景
- 支持浏览器会显示 WebXR 入口按钮
- 不支持沉浸式 VR 时会显示提示，并继续使用 360° 预览模式

## Known Limitations

- 当前包含序章、Chapter 1-4 和 Demo 结尾，可从 `/game` 连续游玩到完成页。
- 角色图、全景和音频都是占位资产。
- VR 沉浸模式的交互是最小可用版本，后续可扩展凝视选择、控制器射线和更完整的 in-scene UI。
- 暂未加入存档/读档，只实现了日志、自动、快进、设置和重开。

## Licensing / Asset Notice

本仓库不使用上海海洋大学官方 logo、官方视觉身份、真实学生姓名或未经授权照片。当前校园背景使用开放授权照片并保留出处说明，角色图为原型资产。项目不代表学校官方立场或背书。
