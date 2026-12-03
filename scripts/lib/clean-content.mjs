/**
 * 内容清洗的纯函数：中文标点归一化与 YAML 围栏识别。
 *
 * 只在代码块外处理中文标点；YAML 围栏只改纯清单，heredoc 保持 shell。
 */

const FULLWIDTH = new Map([
  [',', '，'],
  [';', '；'],
  [':', '：'],
  ['?', '？'],
  ['!', '！'],
]);

const CJK_RE = /[一-鿿]/;
const ASCII_WORD_RE = /[A-Za-z0-9_]/;
const ENTITY_RE = /&[A-Za-z0-9#]+$/;

function fixSegment(segment) {
  const chars = [...segment];
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (!FULLWIDTH.has(ch)) {
      out += ch;
      continue;
    }
    const left = chars[i - 1] || '';
    const right = chars[i + 1] || '';
    if (ch === ';' && ENTITY_RE.test(out)) {
      out += ch;
      continue;
    }
    const leftCjk = CJK_RE.test(left);
    const rightCjk = CJK_RE.test(right);
    if (!leftCjk && !rightCjk) {
      out += ch;
      continue;
    }
    if ((ch === '?' || ch === '!') && ASCII_WORD_RE.test(right)) {
      out += ch;
      continue;
    }
    out += FULLWIDTH.get(ch);
  }
  return out;
}

function fixLine(line) {
  // 行内代码与 URL 不处理；其余片段按“任一侧是中文”判断。
  const parts = line.split(/(`[^`]*`|https?:\/\/[^\s)]+)/g);
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return part;
      return fixSegment(part);
    })
    .join('');
}

/** 把代码块之外、任一侧是中文的半角标点改成全角。 */
export function normalizeCjkPunctuation(markdown) {
  const lines = String(markdown).split('\n');
  let inFence = false;
  return lines
    .map((line) => {
      if (/^```/.test(line)) {
        inFence = !inFence;
        return line;
      }
      if (inFence) return line;
      return fixLine(line);
    })
    .join('\n');
}

function firstMeaningful(lines) {
  for (const line of lines) {
    const text = line.trim();
    if (!text) continue;
    if (text.startsWith('#')) continue;
    if (text === '---') continue;
    return text;
  }
  return '';
}

/** 把纯 YAML 清单的 shell/bash/sh 围栏改成 yaml；heredoc 不动。 */
export function switchYamlFences(markdown) {
  const lines = String(markdown).split('\n');
  const out = [...lines];
  let inFence = false;
  let start = -1;
  let lang = '';

  for (let i = 0; i < lines.length; i++) {
    const open = lines[i].match(/^(\s*)```(\S*)\s*$/);
    if (!inFence && open) {
      inFence = true;
      start = i;
      lang = open[2] || '';
      continue;
    }
    if (!inFence || !/^\s*```\s*$/.test(lines[i])) continue;

    if (['shell', 'bash', 'sh'].includes(lang)) {
      const first = firstMeaningful(lines.slice(start + 1, i));
      if (/^(apiVersion|kind):/.test(first)) {
        out[start] = out[start].replace(/```\S*/, '```yaml');
      }
    }
    inFence = false;
    start = -1;
    lang = '';
  }

  return out.join('\n');
}
