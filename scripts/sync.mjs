// 同步脚本：把本地的两个知识库目录同步进 VuePress 站点
//   工程技术笔记/*.md      -> docs/notes/   （[[双链]] 转成相对 .md 链接）
//   技术手册库/00-索引.md   -> docs/manuals/README.md（PDF 文件名转成站内链接）
//   技术手册库/**/*.pdf    -> docs/.vuepress/public/manuals/（浏览器直接在线看）
//
// 用法：npm run sync
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// ---- 可配置：本机知识库来源（固定路径，仅本地运行）----
const NOTES_SRC = "C:\\Users\\25763\\Documents\\工程技术笔记";
const MANUALS_SRC = "C:\\Users\\25763\\Documents\\技术手册库";

const NOTES_DST = path.join(ROOT, "docs", "notes");
const MANUALS_DST = path.join(ROOT, "docs", "manuals");
const PUBLIC_MANUALS = path.join(ROOT, "docs", ".vuepress", "public", "manuals");

const toPosix = (p) => p.split(path.sep).join("/");

async function walk(dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const WIKI_RE = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;

async function copyFile(src, dst) {
  await fs.mkdir(path.dirname(dst), { recursive: true });
  await fs.copyFile(src, dst);
}

// 清空目录内容但保留目录本身：docs/notes 可能被某个终端/资源管理器当作 cwd 占着，
// 直接 rm 整个目录会 EBUSY。
async function emptyDir(dir) {
  await fs.mkdir(dir, { recursive: true });
  for (const e of await fs.readdir(dir)) {
    await fs.rm(path.join(dir, e), { recursive: true, force: true });
  }
}

async function main() {
  // ---------- 1. 笔记 ----------
  await emptyDir(NOTES_DST);
  const noteFiles = (await walk(NOTES_SRC)).filter((f) => f.endsWith(".md"));

  // name(不含 .md) -> 最终目标路径
  const nameToFinal = new Map();
  const nameSrc = new Map();
  for (const src of noteFiles) {
    const rel = path.relative(NOTES_SRC, src);
    const name = path.basename(rel, ".md");
    const final =
      rel === "00-索引.md" // 总索引变成 /notes/ 的落地页
        ? path.join(NOTES_DST, "README.md")
        : path.join(NOTES_DST, rel);
    if (nameToFinal.has(name)) {
      console.warn(`⚠️  重名笔记（双链无法唯一定位）: ${name}`);
    }
    nameToFinal.set(name, final);
    nameSrc.set(name, src);
  }

  let wikiCount = 0;
  for (const src of noteFiles) {
    const rel = path.relative(NOTES_SRC, src);
    const final =
      rel === "00-索引.md" ? path.join(NOTES_DST, "README.md") : path.join(NOTES_DST, rel);
    let md = await fs.readFile(src, "utf8");
    md = md.replace(WIKI_RE, (m, target, text) => {
      const t = target.trim();
      const dest = nameToFinal.get(t);
      if (!dest) {
        console.warn(`⚠️  断链（未找到笔记）: ${t}  <-  ${rel}`);
        return m;
      }
      wikiCount++;
      const label = (text || t).trim();
      const relPath = toPosix(path.relative(path.dirname(final), dest));
      return `[${label}](${relPath})`;
    });
    await copyFile(src, final);
    await fs.writeFile(final, md, "utf8");
  }
  console.log(`✅ 笔记同步：${noteFiles.length} 篇，转换双链 ${wikiCount} 处`);

  // ---------- 2. 手册 ----------
  await fs.rm(MANUALS_DST, { recursive: true, force: true });
  await fs.rm(PUBLIC_MANUALS, { recursive: true, force: true });

  const manualFiles = await walk(MANUALS_SRC);
  const pdfs = manualFiles.filter((f) => f.toLowerCase().endsWith(".pdf"));

  // filename -> 站内相对链接（相对手册索引页，base 无关，子路径部署也正确）
  const pdfUrl = new Map();
  for (const p of pdfs) {
    const rel = toPosix(path.relative(MANUALS_SRC, p));
    pdfUrl.set(path.basename(p), rel);
    await copyFile(p, path.join(PUBLIC_MANUALS, rel));
  }

  const idx = path.join(MANUALS_SRC, "00-索引.md");
  if (await fs.stat(idx).then(() => true, () => false)) {
    let md = await fs.readFile(idx, "utf8");
    if (pdfs.length) {
      const re = new RegExp(
        [...pdfUrl.keys()].map(escapeRegExp).join("|"),
        "g"
      );
      let n = 0;
      md = md.replace(re, (fname) => {
        n++;
        return `[${fname}](${pdfUrl.get(fname)})`;
      });
      console.log(`✅ 手册索引 PDF 链接：${n} 处`);
    }
    await copyFile(idx, path.join(MANUALS_DST, "README.md"));
    await fs.writeFile(path.join(MANUALS_DST, "README.md"), md, "utf8");
  }
  console.log(`✅ 手册同步：${pdfs.length} 个 PDF 进 public/manuals/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
