# 工程技术知识库

个人工程技术笔记 + 厂商手册的静态站点，基于 [VuePress 2](https://vuepress.vuejs.org/) + [vuepress-theme-hope](https://theme-hope.vuejs.press/)。

- 笔记来源：本地 `Documents\工程技术笔记`（唯一来源）
- 手册来源：本地 `Documents\技术手册库`（PDF 直接在线查看）
- 部署：GitHub Actions 自动构建 → GitHub Pages

## 本地使用

```bash
npm install        # 首次
npm run sync       # 把本地两个知识库目录同步进 docs/（双链自动转链接）
npm run dev        # 本地热更新预览
npm run build      # 构建到 docs/.vuepress/dist
```

## 更新流程

1. 在本地 `工程技术笔记` 里新增/修改笔记
2. `npm run sync` 同步
3. `git add -A && git commit && git push`
4. GitHub Actions 自动构建部署，线上即时更新
