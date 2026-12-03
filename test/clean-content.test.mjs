import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeCjkPunctuation,
  switchYamlFences,
} from '../scripts/lib/clean-content.mjs';

test('中文之间的半角标点转全角，代码块与行内代码保持不变', () => {
  const input = [
    '这是,一段:测试;文本?是的!',
    'Pod,而不是「一次性的」:它。',
    '行内 `a,b:c` 不变,这里是中文,继续。',
    '```shell',
    'echo "中文,标点:不变"',
    '```',
    '结束.',
  ].join('\n');
  const expected = [
    '这是，一段：测试；文本？是的！',
    'Pod，而不是「一次性的」：它。',
    '行内 `a,b:c` 不变，这里是中文，继续。',
    '```shell',
    'echo "中文,标点:不变"',
    '```',
    '结束.',
  ].join('\n');
  assert.equal(normalizeCjkPunctuation(input), expected);
});

test('只改与中文相邻的标点，英文、数字、URL 与实体不动', () => {
  const input = '版本 1,000 与 a,b 不变；见 https://x.test/a,b 和 &amp;中文。中文!abc 不动。';
  const expected = '版本 1,000 与 a,b 不变；见 https://x.test/a,b 和 &amp;中文。中文!abc 不动。';
  assert.equal(normalizeCjkPunctuation(input), expected);
});

test('纯 YAML 清单的 shell 围栏改为 yaml', () => {
  const input = [
    '```shell',
    'apiVersion: v1',
    'kind: Pod',
    '```',
  ].join('\n');
  assert.equal(
    switchYamlFences(input),
    ['```yaml', 'apiVersion: v1', 'kind: Pod', '```'].join('\n')
  );
});

test('带注释的 YAML 围栏也能识别', () => {
  const input = [
    '```bash',
    '# 部署清单',
    '',
    'apiVersion: apps/v1',
    'kind: Deployment',
    '```',
  ].join('\n');
  assert.match(switchYamlFences(input), /^```yaml/m);
});

test('heredoc 与普通 shell 围栏保持不变', () => {
  const heredoc = [
    '```shell',
    'kubectl apply -f - <<EOF',
    'apiVersion: v1',
    'kind: Pod',
    'EOF',
    '```',
  ].join('\n');
  assert.equal(switchYamlFences(heredoc), heredoc);

  const shell = ['```shell', 'kubectl get pods', '```'].join('\n');
  assert.equal(switchYamlFences(shell), shell);
});

test('非 shell 语言的 YAML 围栏保持不变', () => {
  const input = ['```yaml', 'apiVersion: v1', 'kind: Pod', '```'].join('\n');
  assert.equal(switchYamlFences(input), input);
});
