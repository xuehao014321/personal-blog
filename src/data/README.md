# 静态数据目录与本地 SQLite 同步指南

本目录 (`src/data/`) 存放博客与作品集前端直接读取的中英双语静态 JSON 数据，已完全脱离 Sanity CMS，构建后零外部 API 依赖。

## 文件说明

- `about.json` / `about.zh.json`：`about.html` 使用的个人简介、教育/竞赛与技能数据（`section`: `bio` | `edu` | `skills`，双语条目数量与 `orderNumber` 保持 1:1 对应）。
- `projects.json` / `projects.zh.json`：`projects.html` 使用的项目展示卡片数据（`category`: `HW` | `FS` | `AI`，`id` 与 `projectNumber` 保持 1:1 对应，按 `projectNumber` 数值升序排列）。
- `posts.json` / `posts.zh.json`：`index.html` 时间轴卡片数据（`year`: `2023` | `2024` | `2025` | `2026`，按年份及 `publishedAt` 倒序排列；每篇均配置真实 GitHub 链接或站内锚点深链）。
- `../content.js`：统一静态内容加载器，通过 `getBlogPosts(lang)`、`getProjects(lang)`、`getAboutItems(lang)` 按 `'en'` / `'zh'` 返回对应语言数据。
- `../../scripts/sqlite-to-json.mjs`：可选的本地 SQLite 双向同步脚本（零第三方依赖，使用 Node.js 内置 `node:sqlite`，默认同步英文主表 `*.json`）。

---

## 方式一：直接编辑双语 JSON（最快）

1. 修改英文主文件 `about.json`、`projects.json`、`posts.json` 时，同步更新对应的中文文件 `about.zh.json`、`projects.zh.json`、`posts.zh.json`，确保 `id`、`slug`、`section`、`category`、`orderNumber`、`year` 与链接一致。
   - **提示**：若在 `posts.json` / `posts.zh.json` 新增文章，`year` 需对应 `index.html` 中已有的 `#posts-2023` ~ `#posts-2026` 容器；请勿填写 `"#"` 占位链接。
2. 本地预览与构建验证：

```cmd
cd /d "D:\Desktop\UTAR\year3\Sem3\UCCD2063 ARTIFICIAL INTELLIGENCE TECHNIQUES\blog"
npm run dev
npm run build
```

3. 确认无误后提交并推送部署：

```cmd
git add src/data/
git commit -m "chore: update bilingual portfolio static data"
git push
```

---

## 为项目添加实物图片 / GIF / 短视频 (`media`)

`projects.json` / `projects.zh.json` 的每个项目均支持可选的 `media` 数组：
- **有 `media` 字段**：自动以「左文右图 / 右文左图」交错分栏展示，支持角标瞄准框、图注、点击全屏灯箱；放 **2 项以上** 时自动激活堆叠底板、左右切换箭头与底部缩略胶片条。
- **无 `media` 字段**：自动排版为双列纯文字 Bento 卡片（同一排出现奇数张纯文字卡时末尾自动通栏，不留空白）。

1. 将实物照片（`.jpg` / `.png` / `.webp`）、循环动图（`.gif`）或静音短视频（推荐 `.mp4` / `.webm`）放入 `blog/public/media/` 目录（也可以复用 `blog/public/projects/*.svg` 架构图）。
2. 在对应项目对象中添加或追加 `media` 列表（`projects.json` 写英文 `alt`/`caption`，`projects.zh.json` 写中文 `alt`/`caption`）：

```json
"media": [
  {
    "type": "image",
    "badge": "photo",
    "src": "/media/ecosortnet-rig.jpg",
    "alt": "EcoSortNet hardware prototype wiring",
    "caption": "树莓派 5 与多传感器隔离底板实拍"
  },
  {
    "type": "video",
    "badge": "video",
    "src": "/media/ecosortnet-demo.mp4",
    "poster": "/media/ecosortnet-rig.jpg",
    "alt": "EcoSortNet live sorting loop",
    "caption": "物理投递 → 边缘推理 → 舵机分拣 4 秒演示（静音循环）"
  }
]
```

> `badge` 可选值：`schematic`（架构图解）、`photo`（实物拍摄）、`gif`（动图演示）、`video`（视频演示）、`ui`（界面预览）。
> 建议优先将较长的屏幕录制通过 `ffmpeg` 转为轻量 `.mp4`（`"type": "video"`），比直接放十几 MB 的大 GIF 加载快很多且支持视口外自动暂停播放。

---

## 方式二：使用本地 SQLite 管理后再导出 JSON（可选）

需要 **Node.js >= 22.5**（内置 `node:sqlite`，无需额外 `npm install`）。

1. 从现有英文主文件 `src/data/*.json` 初始化本地 `blog.sqlite`：

```cmd
cd /d "D:\Desktop\UTAR\year3\Sem3\UCCD2063 ARTIFICIAL INTELLIGENCE TECHNIQUES\blog"
node scripts/sqlite-to-json.mjs --init
```

2. 使用任意 SQLite 工具（如 DB Browser for SQLite、VS Code SQLite Viewer）修改 `blog.sqlite` 中的 `about_items`、`projects`、`posts` 表。
3. 将修改导回 `src/data/*.json`，随后按需同步 `*.zh.json` 中文文案：

```cmd
node scripts/sqlite-to-json.mjs --export
```

4. 执行本地构建测试并推送上线：

```cmd
npm run build
git add src/data/
git commit -m "chore: sync portfolio data from sqlite"
git push
```

> **提示**：`blog.sqlite` 仅用于本地管理，无需提交到 Git 仓库（建议保留在本地工作区即可）。
