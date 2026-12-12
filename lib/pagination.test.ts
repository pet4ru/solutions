import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_LIMIT, MAX_LIMIT, parsePagination } from './pagination';

test('без параметров — значения по умолчанию', () => {
  assert.deepEqual(parsePagination({}), { limit: DEFAULT_LIMIT, offset: 0 });
});

test('limit больше 100 обрезается до 100', () => {
  assert.deepEqual(parsePagination({ limit: '500' }), { limit: MAX_LIMIT, offset: 0 });
  assert.deepEqual(parsePagination({ limit: '101' }), { limit: MAX_LIMIT, offset: 0 });
});

test('корректные limit и offset сохраняются', () => {
  assert.deepEqual(parsePagination({ limit: '25', offset: '50' }), { limit: 25, offset: 50 });
});

test('мусор в параметрах — значения по умолчанию', () => {
  assert.deepEqual(parsePagination({ limit: 'abc', offset: 'abc' }), {
    limit: DEFAULT_LIMIT,
    offset: 0,
  });
  assert.deepEqual(parsePagination({ limit: '', offset: '-5' }), {
    limit: DEFAULT_LIMIT,
    offset: 0,
  });
  assert.deepEqual(parsePagination({ limit: '0' }), { limit: DEFAULT_LIMIT, offset: 0 });
});
