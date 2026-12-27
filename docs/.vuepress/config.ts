import { defineUserConfig } from "vuepress";
import { viteBundler } from "@vuepress/bundler-vite";
import { hopeTheme } from "vuepress-theme-hope";

export default defineUserConfig({
  bundler: viteBundler({
    viteOptions: {
      ssr: {
        // theme-hope rc.112 漏了把 @vuepress/theme-helper 加入 SSR 内联，
        // 导致其运行时 import "@temp/theme-helper" 无法解析，手动补上。
        noExternal: [
          "@vuepress/helper",
          "vuepress-shared",
          "@vuepress/theme-helper",
          "@vuepress/search-helper",
          "slimsearch",
        ],
      },
    },
  }),
  lang: "zh-CN",
  // GitHub Pages 项目站部署在子路径 /kb-site/ 下，必须设 base，否则资源 404
  base: "/kb-site/",
  title: "工程技术知识库",
  description: "PLC · 机器视觉 · 电气基础 的个人知识库",

  theme: hopeTheme({
    hostname: "https://wyw-s.github.io/kb-site",

    navbar: [
      { text: "首页", link: "/" },
      { text: "笔记", link: "/notes/" },
      { text: "手册", link: "/manuals/" },
    ],

    sidebar: "structure",

    markdown: {
      // 数学公式（笔记里有 $$...$$ 块级公式）
      math: { type: "katex" },
    },

    plugins: {
      icon: { assets: "fontawesome-with-brands" },
      slimsearch: {},
    },
  }),
});
