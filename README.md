# 工程技术知识库

个人工程技术笔记 + 厂商手册的静态站点，基于 [VuePress 2](https://vuepress.vuejs.org/) + [vuepress-theme-hope](https://theme-hope.vuejs.press/)。

- 笔记来源：本地 `Documents\工程技术笔记`（唯一来源）
- 手册来源：本地 `Documents\技术手册库`（PDF 直接在线查看）
- 部署：GitHub Actions 自动构建 → GitHub Pages

## 本地使用

> 需要 Node ≥ 22.22（本机用 nvm：`nvm use 24`）。

```bash
npm install        # 首次
npm run sync       # 把本地两个知识库目录同步进 docs/（双链自动转链接）
npm run dev        # 本地热更新预览
npm run build      # 构建到 docs/.vuepress/dist
```

## 首次部署（一次性，需要能访问 github.com 的网络）

1. 开代理（如 Clash），配置 git 走它：
   ```bash
   git config --global http.proxy http://127.0.0.1:7897
   git config --global https.proxy http://127.0.0.1:7897
   ```
2. 在 GitHub 网页新建一个**公开**空仓库（名字如 `kb-site`，不要勾选 README）。
3. 关联远程并推送：
   ```bash
   git remote add origin https://github.com/<用户名>/kb-site.git
   git branch -M main
   git push -u origin main
   ```
4. 仓库 **Settings → Pages → Source** 选 **GitHub Actions**。
5. 首次 push 会触发 Actions 自动构建部署，完成后访问 `https://<用户名>.github.io/kb-site/`。
6. 把 `docs/.vuepress/config.ts` 里的 `hostname` 改成真实域名，再 commit+push 一次。

## 更新流程

1. 在本地 `工程技术笔记` 里新增/修改笔记
2. `npm run sync` 同步
3. `git add -A && git commit && git push`
4. GitHub Actions 自动构建部署，线上即时更新
