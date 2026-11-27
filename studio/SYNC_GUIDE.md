# Sanity Studio 数据同步与部署指南（2026 履历更新）

本指南说明如何在 `blog/studio/` 目录下启动本地 Sanity Studio、备份线上 `production` 数据集、安全导入 `data/career-2026-update.ndjson`，以及重新部署托管版 Sanity Studio。

> **项目配置确认**（来自 `sanity.cli.js` 与 `sanity.config.js`）：
> - `projectId`: `wyai1huf`
> - `dataset`: `production`
> - Schema 类型：`aboutItem`、`project`、`blogPost`

---

## 1. 进入目录并安装依赖

在 **Windows CMD（命令提示符）** 中进入 `blog/studio/` 目录并安装依赖（如已安装可跳过 `npm install`）。

> **重要提示**：
> - 如果当前终端位于 `C:` 盘，Windows CMD 必须使用 `cd /d` 才能跨盘符切换到 `D:` 盘（不加 `/d` 会切换失败）。
> - 以下所有命令请**逐行复制运行**，切勿把带 `#` 的注释行一起粘贴到命令行中（例如粘贴到 `npx sanity login` 后可能导致参数解析异常）。

```cmd
cd /d "D:\Desktop\UTAR\year3\Sem3\UCCD2063 ARTIFICIAL INTELLIGENCE TECHNIQUES\blog\studio"
npm install
```

---

## 2. 登录 Sanity 并本地启动 Studio

首次操作或登录态过期时，先执行登录（会打开浏览器完成 OAuth 授权）：

```bash
npx sanity login
```

启动本地 Sanity Studio 进行预览或手动检查现有文档：

```bash
npm run dev
```

启动后按终端提示访问本地地址（通常为 `http://localhost:3333`），确认能正常看到现有的 `Blog Post`、`Project` 和 `About Item` 文档。

---

## 3. 备份现有 `production` 数据集（强烈建议）

在执行任何批量导入前，先将当前 `production` 数据集完整导出为压缩归档文件，以便随时回滚：

```bash
npx sanity dataset export production backup.tar.gz
```

> **提示**：如已存在同名 `backup.tar.gz`，建议按日期命名（例如 `backup-2026-11-17.tar.gz`），且不要将备份包提交到公开 Git 仓库。如需回滚，可执行 `npx sanity dataset import backup.tar.gz production --replace`。

---

## 4. 安全导入 `data/career-2026-update.ndjson`

确认已做好备份后，使用 `--replace` 参数导入本次整理好的履历、项目与技术博客数据：

```bash
npx sanity dataset import data/career-2026-update.ndjson production --replace
```

### 导入说明与注意事项

1. **幂等更新机制**：`career-2026-update.ndjson` 中的每条文档均使用固定的 `_id`（如 `about-bio-career-2026`、`project-04-fae-bootcamp`、`post-2026-lidar-udp-packet-labs`）。`--replace` 仅会覆盖同 `_id` 的文档并新增不存在的文档，**不会删除**原有的 `01`–`03` 号旧项目或早期文章。
2. **About 页旧卡片去重检查**：若此前在 Studio 中手动创建过 `aboutItem`（使用的是随机 UUID `_id`），导入后可能会与本次新增的 `about-*` 卡片同时显示在 `about.html`。建议导入后打开 Studio（`npm run dev`），在 **About Item** 列表中核对旧卡片：若内容已被新卡片替代，手动删除或归档旧文档即可。
3. **Project 排序规则**：前端 `PROJECTS_QUERY` 按 `projectNumber asc` 升序排列。本次新增项目编号为 `"04"` 至 `"10"`，会自然排在原有 `"01"`–`"03"` 项目之后。
4. **Blog Post 年份容器匹配**：前端仅会渲染对应 `#posts-${year}` 容器存在的年份（当前支持 `2023`–`2026`）。本次新增文章均严格使用 `year: 2025` 或 `year: 2026`，导入后可直接在首页时间轴展示。
5. **前端 CDN 缓存延迟**：前端 `src/sanity.js` 启用了 `useCdn: true`，导入并发布后线上站点通常会在 **1 分钟内**自动刷新生效（本地开发或强制刷新页面可确认最新数据）。

---

## 5. 部署托管版 Sanity Studio

如需将最新 Studio 界面发布到 Sanity 托管域名（`*.sanity.studio`）：

```bash
npm run deploy
```

按命令行提示确认或输入 Studio hostname 即可完成线上部署。

---

## 快速命令清单（备忘 — 请逐行执行，勿整段含注释粘贴）

```cmd
cd /d "D:\Desktop\UTAR\year3\Sem3\UCCD2063 ARTIFICIAL INTELLIGENCE TECHNIQUES\blog\studio"
npm install
npx sanity login
npx sanity dataset export production backup.tar.gz
npx sanity dataset import data/career-2026-update.ndjson production --replace
npm run dev
npm run deploy
```
