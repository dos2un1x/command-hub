/**
 * 数据页生成器：把 assets/data/*.json 渲染成 command/guide/*.md。
 *
 * 用法:
 *   node scripts/generate-data-pages.mjs          # 写入
 *   node scripts/generate-data-pages.mjs --check  # 只检查是否与 JSON 一致
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA_DIR = path.join(ROOT, 'assets', 'data');
const GUIDE_DIR = path.join(ROOT, 'command', 'guide');
const check = process.argv.includes('--check');

function quizBlock(quiz) {
  const lines = ['## 读完自测', '', '合上页面，先回答，再展开对照。', ''];
  quiz.forEach((item, i) => lines.push(`${i + 1}. ${item.q}`));
  lines.push('', '<details>', '<summary>答案</summary>', '');
  quiz.forEach((item, i) => lines.push(`${i + 1}. ${item.a}`));
  lines.push('', '</details>', '');
  return lines;
}

function relatedBlock(related) {
  return ['## 相关条目', '', ...related.map((r) => `- [${r.label}](${r.href}) — ${r.desc}`), ''];
}

function linksBlock(links) {
  return ['## 参考链接', '', ...links.map((l) => `- [${l.label}](${l.url})`), ''];
}

export function renderCloudEquivalence(data) {
  const lines = [data.slug, '===', '', data.desc, '', '## 使用方式', '', data.intro, ''];
  for (const section of data.sections) {
    lines.push(`## ${section.title}`, '');
    lines.push('| 能力 | AWS | Azure | GCP | 阿里云 | 腾讯云 | 华为云 |');
    lines.push('|---|---|---|---|---|---|---|');
    for (const row of section.rows) {
      lines.push(`| ${row.capability} | ${row.aws} | ${row.azure} | ${row.gcp} | ${row.aliyun} | ${row.tencent} | ${row.huawei} |`);
    }
    lines.push('');
  }
  lines.push('## 易错点', '', ...data.notes.map((n) => `- ${n}`), '');
  lines.push(...relatedBlock(data.related));
  lines.push(...linksBlock(data.links));
  lines.push(...quizBlock(data.quiz));
  return lines.join('\n');
}

export function renderPorts(data) {
  const lines = [data.slug, '===', '', data.desc, '', '## 使用方式', '', data.intro, ''];
  for (const section of data.sections) {
    lines.push(`## ${section.title}`, '');
    lines.push('| 端口 | 协议 | 用途 | 备注 |');
    lines.push('|---:|---|---|---|');
    for (const row of section.rows) {
      lines.push(`| ${row.port} | ${row.protocol} | ${row.usage} | ${row.note || ''} |`);
    }
    lines.push('');
  }
  lines.push('## 易错点', '', ...data.notes.map((n) => `- ${n}`), '');
  lines.push(...relatedBlock(data.related));
  lines.push(...linksBlock(data.links));
  lines.push(...quizBlock(data.quiz));
  return lines.join('\n');
}

export function renderTopicHub(data) {
  const lines = [data.slug, '===', '', data.desc, '', '## 使用方式', '', data.intro, ''];
  for (const group of data.groups) {
    lines.push(`## ${group.title}`, '');
    for (const item of group.items) {
      lines.push(`- [${item.label}](${item.href}) — ${item.desc}`);
    }
    lines.push('');
  }
  lines.push(...relatedBlock(data.related));
  lines.push(...linksBlock(data.links));
  lines.push(...quizBlock(data.quiz));
  return lines.join('\n');
}

async function readJson(name) {
  return JSON.parse(await fs.readFile(path.join(DATA_DIR, name), 'utf8'));
}

const outputs = [];
if (await fs.stat(path.join(DATA_DIR, 'cloud-equivalence.json')).catch(() => null)) {
  outputs.push({ file: 'cloud-equivalence.md', content: renderCloudEquivalence(await readJson('cloud-equivalence.json')) });
}
if (await fs.stat(path.join(DATA_DIR, 'ports.json')).catch(() => null)) {
  outputs.push({ file: 'common-ports.md', content: renderPorts(await readJson('ports.json')) });
}
if (await fs.stat(path.join(DATA_DIR, 'topic-hubs.json')).catch(() => null)) {
  const hubs = await readJson('topic-hubs.json');
  for (const hub of hubs) {
    outputs.push({ file: `${hub.slug}.md`, content: renderTopicHub(hub) });
  }
}

let changed = 0;
let mismatched = 0;
for (const output of outputs) {
  const target = path.join(GUIDE_DIR, output.file);
  const current = await fs.readFile(target, 'utf8').catch(() => '');
  if (current === output.content) continue;
  if (check) {
    mismatched++;
    console.log(`不一致: ${output.file}`);
  } else {
    await fs.writeFile(target, output.content);
    changed++;
    console.log(`写入: ${output.file}`);
  }
}
if (check) {
  if (mismatched) process.exit(1);
  console.log(`数据页一致: ${outputs.length} 个`);
} else {
  console.log(`完成: ${changed} 个文件有更新，共 ${outputs.length} 个数据页`);
}
