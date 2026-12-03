/**
 * 版本/EOL 总表渲染器。
 *
 * 用法:
 *   node scripts/render-version-eol.mjs          # 写入
 *   node scripts/render-version-eol.mjs --check  # 只检查
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'assets', 'data', 'version-eol.json');
const PAGE = path.join(ROOT, 'command', 'guide', 'version-eol-matrix.md');
const check = process.argv.includes('--check');

const data = JSON.parse(await fs.readFile(DATA, 'utf8'));

const blocks = data.sections.map((section) => {
  const lines = [
    `## ${section.title}`,
    '',
    '| 项目 | 状态 | 当前版本 / 关键时间 | 建议 |',
    '|---|---|---|---|',
    ...section.rows.map(
      (row) => `| ${row.project} | ${row.status} | ${row.version} | ${row.advice} |`
    ),
    '',
  ];
  return lines.join('\n');
});

const expected = [
  '<!-- BEGIN:VERSION-EOL -->',
  ...blocks,
  '<!-- END:VERSION-EOL -->',
].join('\n');

let markdown = await fs.readFile(PAGE, 'utf8');
const start = markdown.indexOf('<!-- BEGIN:VERSION-EOL -->');
let next;
if (start >= 0) {
  const end = markdown.indexOf('<!-- END:VERSION-EOL -->', start);
  if (end < 0) throw new Error('version-eol-matrix.md: 缺少 END 标记');
  next = markdown.slice(0, start) + expected + markdown.slice(end + '<!-- END:VERSION-EOL -->'.length);
} else {
  const sectionStart = markdown.indexOf('## Kubernetes 生态');
  const sectionEnd = markdown.indexOf('## 维护方式');
  if (sectionStart < 0 || sectionEnd < 0) {
    throw new Error('version-eol-matrix.md: 找不到要替换的版本表区块');
  }
  next = markdown.slice(0, sectionStart) + expected + '\n' + markdown.slice(sectionEnd);
}

if (next === markdown) {
  console.log('版本表已是最新');
} else if (check) {
  console.log('版本表与 assets/data/version-eol.json 不一致');
  process.exit(1);
} else {
  await fs.writeFile(PAGE, next);
  console.log('已更新 version-eol-matrix.md');
}
