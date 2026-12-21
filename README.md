# TechRecall V1

结构化技术学习与面试表达练习站。使用 Vue 3、VitePress，适用于 GitHub Pages。

## V1 功能

- 按面渣手册收录 Redis 全部 8 章、57 题目录及相关追问；第 1–57 题均已更新，包含五阶段内容与相关追问。
- 每题包含理解、框架、关键词树、记忆、闭卷五个阶段，并覆盖相关追问。
- 居中且对齐的层级知识树、交互演示、题目搜索、移动端适配。
- 闭卷作答、对照检查、自评掌握程度，进度及草稿保存至当前浏览器的 localStorage。
- 无后端、无登录、无 AI 自动评分、无跨设备同步。

学习资料参考《面渣逆袭 Redis 篇 V2.0》，内容为理解与表达训练整理。

## 自己添加总结

现在每题一个 JSON 文件，位于 `docs/content/redis/章节/题号-题目名称.json`，五个阶段集中填写，无需修改前端组件。手册标星题的文件名带 `★`，文件内用 `starred: true` 标记。

- [内容维护指南](docs/内容维护指南.md)：字段说明、示例、填写步骤和检查方法。
- [完整题目目录](docs/题目目录.md)：57 道题及追问、PDF 页码和内容文件链接。
- [通用单题模板](templates/单题模板.json)：复制五阶段结构，并替换自己的总结文字。

例如修改或补充第 15 题，只需编辑 `docs/content/redis/03-高可用/015-主从复制了解吗？.json`。写作期间保持 `status` 为 `pending`；五部分完成后改成 `ready`，运行 `npm run content:check`，再通过 `npm run docs:dev` 查看效果。现有 57 题无需再修改其他文件。

`npm test` 包含本次迁移的原始 14 题内容指纹检查，用于确认迁移没有改写答案。如果以后主动修改这 14 题的内容，指纹测试会提示变化；日常新增总结使用 `npm run content:check` 与 `npm run docs:build` 验证即可。

## 本地使用

要求 Node.js 22 或更高版本、npm、Git。

在项目根目录执行：

```sh
npm ci
npm run docs:dev
```

根据终端提示访问本地地址（通常是 http://localhost:5173/tech-recall/）。

停止开发服务器：Ctrl+C。

生产构建：

```sh
npm run docs:build
npm run docs:preview
```

## GitHub Pages 部署

本项目已针对 https://github.com/ronghuixiao/tech-recall 设置路径前缀 /tech-recall/。

1. 将源文件放入已克隆的仓库根目录，保留原来的 .git 目录。
2. git add .，git commit -m "Initialize TechRecall V1"，git branch -M main，git push -u origin main。
3. GitHub 仓库 Settings → Pages → Build and deployment → Source → GitHub Actions。
4. Actions → Deploy TechRecall → Run workflow（main）。如果自动运行已经成功，可跳过手动运行。
5. build 和 deploy 均成功后，访问 https://ronghuixiao.github.io/tech-recall/。

已提供 .github/workflows/deploy.yml。无需上传 node_modules 或生成的 dist 目录。
后续向 main 推送提交会触发自动部署。

## 项目结构

- docs/data/questions.js：题目与五阶段内容
- docs/components/StudyDesk.vue：学习台、导航、闭卷、自评、进度
- docs/components/KnowledgeTree.vue：结构化关键词树
- docs/components/InteractiveDemo.vue：交互演示
- docs/.vitepress/theme/style.css：站点样式
- docs/.vitepress/config.mts：VitePress 配置（包含部署路径）
- .github/workflows/deploy.yml：部署流水线

新增题目时以现有 questions.js 数据格式为参考。拓展新学科时可在数据结构与导航中增加模块。

## 数据说明

进度与草稿只保存在当前浏览器及站点地址下；清除浏览器数据、换设备、从本地切换到线上地址时不会自动同步。公开站点的源码和答案也可以由访问者查看，因此闭卷功能用于个人学习，不是防作弊系统。
