/** 搜索词上报的纯逻辑：归一化、长度限制与去重窗口。 */

export function normalizeSearchQuery(value) {
  return String(value || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
}

/**
 * 是否应该上报这次搜索。
 * @param {{query: string, dnt: boolean, lastQuery?: string, lastAt?: number, now: number, minInterval?: number}} input
 */
export function shouldReportSearch({ query, dnt, lastQuery = '', lastAt = 0, now, minInterval = 1000 }) {
  const normalized = normalizeSearchQuery(query);
  if (!normalized || dnt) return false;
  return !(normalized === lastQuery && now - lastAt < minInterval);
}
