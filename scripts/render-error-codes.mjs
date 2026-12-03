/**
 * 结构化错误码区块渲染器。
 *
 * 用法:
 *   node scripts/render-error-codes.mjs          # 写入
 *   node scripts/render-error-codes.mjs --check  # 只检查
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'assets', 'data', 'error-codes.json');
const PAGE = path.join(ROOT, 'command', 'guide', 'error-code-index.md');
const check = process.argv.includes('--check');

const data = JSON.parse(await fs.readFile(DATA, 'utf8'));
const lines = ['## 结构化错误码速查', ''];
for (const section of data.sections) {
  lines.push(`### ${section.title}`, '');
  lines.push(`| ${section.columns.join(' | ')} |`);
  lines.push(`|${section.columns.map(() => '---').join('|')}|`);
  for (const row of section.rows) {
    lines.push(`| ${row.join(' | ')} |`);
  }
  lines.push('');
}
const expected = [
  '<!-- BEGIN:ERROR-CODES -->',
  lines.join('\n').trimEnd(),
  '<!-- END:ERROR-CODES -->',
].join('\n');

let markdown = await fs.readFile(PAGE, 'utf8');
const start = markdown.indexOf('<!-- BEGIN:ERROR-CODES -->');
const end = markdown.indexOf('<!-- END:ERROR-CODES -->');
if (start < 0 || end < 0) throw new Error('error-code-index.md: 缺少 ERROR-CODES 标记');
const next =
  markdown.slice(0, start) + expected + markdown.slice(end + '<!-- END:ERROR-CODES -->'.length);

if (next === markdown) {
  console.log('错误码速查已是最新');
} else if (check) {
  console.log('错误码速查与 assets/data/error-codes.json 不一致');
  process.exit(1);
} else {
  await fs.writeFile(PAGE, next);
  console.log('已更新 error-code-index.md');
}
