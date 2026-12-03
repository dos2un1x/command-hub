/**
 * 一次性内容清洗 CLI。
 *
 * 用法:
 *   node scripts/clean-content.mjs                 # 干跑，只统计
 *   node scripts/clean-content.mjs --write         # 写回
 *   node scripts/clean-content.mjs --write --yaml  # 只改 YAML 围栏
 *   node scripts/clean-content.mjs --write --punct # 只改中文标点
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { normalizeCjkPunctuation, switchYamlFences } from './lib/clean-content.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const COMMAND_DIR = path.join(ROOT, 'command');
const args = process.argv.slice(2);
const write = args.includes('--write');
const onlyYaml = args.includes('--yaml');
const onlyPunct = args.includes('--punct');
const doYaml = onlyYaml || !onlyPunct;
const doPunct = onlyPunct || !onlyYaml;

const branchDirs = (await fs.readdir(COMMAND_DIR, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const summary = [];
const samples = [];
let changedFiles = 0;

for (const branch of branchDirs) {
  const dir = path.join(COMMAND_DIR, branch);
  const files = (await fs.readdir(dir)).filter((f) => f.endsWith('.md')).sort();
  let changed = 0;
  let yamlChanges = 0;
  let punctChanges = 0;

  for (const file of files) {
    const filePath = path.join(dir, file);
    const raw = await fs.readFile(filePath, 'utf8');
    let next = raw;
    if (doYaml) {
      const afterYaml = switchYamlFences(next);
      if (afterYaml !== next) yamlChanges++;
      next = afterYaml;
    }
    if (doPunct) {
      const afterPunct = normalizeCjkPunctuation(next);
      if (afterPunct !== next) punctChanges++;
      next = afterPunct;
    }
    if (next === raw) continue;
    changed++;
    if (samples.length < 20) samples.push(`${branch}/${file}`);
    if (write) await fs.writeFile(filePath, next);
  }

  if (changed) summary.push({ branch, files: files.length, changed, yamlChanges, punctChanges });
  changedFiles += changed;
}

console.log(`模式: ${write ? '写入' : '干跑'}，改动文件 ${changedFiles} 个`);
console.log('| 分支 | 页数 | 改动 | YAML 围栏 | 标点 |');
console.log('|---|---:|---:|---:|---:|');
for (const row of summary) {
  console.log(`| ${row.branch} | ${row.files} | ${row.changed} | ${row.yamlChanges} | ${row.punctChanges} |`);
}
if (!write) {
  console.log('\n示例:');
  for (const sample of samples) console.log(`- ${sample}`);
  console.log('\n确认后加 --write 写回。');
}
