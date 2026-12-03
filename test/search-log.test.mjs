import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSearchQuery, shouldReportSearch } from '../scripts/lib/search-log.mjs';

test('搜索词归一化：去控制字符、压缩空白、截断 100 字符', () => {
  assert.equal(normalizeSearchQuery('  kubectl\u0000  get\tpods  '), 'kubectl get pods');
  assert.equal(normalizeSearchQuery('a'.repeat(120)).length, 100);
  assert.equal(normalizeSearchQuery(null), '');
});

test('空查询与 DNT 不上报', () => {
  assert.equal(shouldReportSearch({ query: '   ', dnt: false, now: 1000 }), false);
  assert.equal(shouldReportSearch({ query: 'kafka', dnt: true, now: 1000 }), false);
});

test('同一查询在去重窗口内不重复上报', () => {
  assert.equal(
    shouldReportSearch({ query: 'kafka', dnt: false, lastQuery: 'kafka', lastAt: 1000, now: 1500 }),
    false
  );
  assert.equal(
    shouldReportSearch({ query: 'kafka', dnt: false, lastQuery: 'kafka', lastAt: 1000, now: 2500 }),
    true
  );
  assert.equal(
    shouldReportSearch({ query: 'redis', dnt: false, lastQuery: 'kafka', lastAt: 1000, now: 1500 }),
    true
  );
});
