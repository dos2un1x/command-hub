import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

const URL_RE = /https?:\/\/[^\s<>"'）】，。；：！？、]+/g;
const MD_URL_RE = /\]\((https?:\/\/[^)\s]+)\)/g;
const TRAILING = /[.,;:!?，。；：！？、）】》]+$/;

/** 从 Markdown 的“参考链接”章节提取外链；返回 Map<url, Set<pagePath>>。 */
export function extractReferenceLinks(markdown, pagePath = '') {
  const lines = String(markdown || '').split(/\r?\n/);
  const start = lines.findIndex((line) => /^##\s+参考链接\s*$/.test(line.trim()));
  if (start < 0) return new Map();
  const result = new Map();
  const add = (raw) => {
    const url = raw.replace(TRAILING, '');
    if (!result.has(url)) result.set(url, new Set());
    if (pagePath) result.get(url).add(pagePath);
  };
  for (let i = start + 1; i < lines.length; i++) {
    if (/^##\s+/.test(lines[i])) break;
    const line = lines[i];
    let rest = line;
    for (const match of line.matchAll(MD_URL_RE)) {
      add(match[1]);
      rest = rest.replace(match[0], ' ');
    }
    for (const match of rest.matchAll(URL_RE)) add(match[0]);
  }
  return result;
}

/** 合并多个页面的外链，返回 Map<url, Set<pagePath>>。 */
export function mergeReferenceLinks(pageMarkdowns) {
  const merged = new Map();
  for (const [pagePath, markdown] of Object.entries(pageMarkdowns)) {
    for (const [url, pages] of extractReferenceLinks(markdown, pagePath)) {
      if (!merged.has(url)) merged.set(url, new Set());
      for (const page of pages) merged.get(url).add(page);
    }
  }
  return merged;
}

async function probe(url, { fetchImpl = fetch, timeoutMs = 8000 } = {}) {
  // 部分站点会按 UA 区分爬虫：默认 UA 会被返回 404/400，浏览器 UA 才能拿到真实页面或 403。
  const headers = {
    'user-agent': BROWSER_UA,
    'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8',
  };
  let response;
  try {
    response = await fetchImpl(url, {
      method: 'HEAD',
      redirect: 'follow',
      headers,
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    response = null;
  }
  if (!response || response.status === 405 || response.status === 403 || response.status === 501) {
    try {
      response = await fetchImpl(url, {
        method: 'GET',
        redirect: 'follow',
        headers: { ...headers, range: 'bytes=0-0' },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      return { ok: false, status: null, error: error?.name || 'fetch failed' };
    }
  }
  const status = response.status;
  return { ok: status >= 200 && status < 400, status, error: null };
}

/**
 * 用 curl 复检 404。部分站点会按 TLS 指纹/UA 对 Node fetch 返回 404，
 * 但浏览器 UA 的 curl 能拿到真实状态（常见 200 或 403 反爬）。
 */
async function probeWithCurl(url, { timeoutMs = 8000 } = {}) {
  try {
    const { stdout } = await execFileAsync(
      'curl',
      [
        '-sS',
        '-L',
        '--max-time',
        String(Math.max(1, Math.ceil(timeoutMs / 1000))),
        '-A',
        BROWSER_UA,
        '-o',
        '/dev/null',
        '-w',
        '%{http_code}',
        url,
      ],
      { timeout: timeoutMs + 2000 }
    );
    const status = Number(String(stdout).trim());
    if (!Number.isFinite(status) || status === 0) {
      return { ok: false, status: null, error: 'curl failed' };
    }
    return { ok: status >= 200 && status < 400, status, error: null };
  } catch (error) {
    return { ok: false, status: null, error: error?.name || 'curl failed' };
  }
}

/** host 是否在 allowlist 中；支持精确 host 和 *.example.com 通配。 */
export function isAllowlisted(url, status, hosts = [], statuses = [403, 429]) {
  if (!hosts.length || !statuses.includes(status)) return false;
  let host;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return false;
  }
  return hosts.some((entry) => {
    const h = String(entry).toLowerCase();
    return h.startsWith('*.') ? host.endsWith(h.slice(1)) : host === h;
  });
}

/** 并发检查外链；返回 [{url, pages, ok, allowed, status, error}]。 */
export async function checkExternalLinks(entries, options = {}) {
  const {
    concurrency = 12,
    timeoutMs = 8000,
    fetchImpl = fetch,
    retry = 0,
    allowlist = [],
    allowStatuses = [403, 429],
    curlFallback = false,
  } = options;
  const list = entries instanceof Map ? [...entries.entries()] : entries;
  const results = new Array(list.length);
  let cursor = 0;

  async function worker() {
    while (cursor < list.length) {
      const index = cursor++;
      const [url, pages] = list[index];
      let probeResult = await probe(url, { fetchImpl, timeoutMs });
      for (let attempt = 0; attempt < retry && !probeResult.ok && probeResult.error; attempt++) {
        probeResult = await probe(url, { fetchImpl, timeoutMs });
      }
      if (curlFallback && probeResult.status === 404) {
        const curlResult = await probeWithCurl(url, { timeoutMs });
        if (curlResult.status !== null) probeResult = curlResult;
      }
      const allowed = isAllowlisted(url, probeResult.status, allowlist, allowStatuses);
      results[index] = {
        url,
        pages: [...(pages || [])].sort(),
        ...probeResult,
        ok: probeResult.ok || allowed,
        allowed,
      };
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, Math.max(1, list.length)) }, () => worker())
  );
  return results;
}
