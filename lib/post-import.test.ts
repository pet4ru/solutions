import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_IMPORT_ITEMS, parsePostsPayload } from './post-import';

const valid = { title: 'T', body: 'B', author: 'A' };

test('битый JSON → ошибка', () => {
  const result = parsePostsPayload('{ not json');
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.error, 'invalid JSON');
});

test('не массив → ошибка', () => {
  const result = parsePostsPayload('{"title":"T"}');
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.error, /array/);
});

test('валидный массив парсится', () => {
  const result = parsePostsPayload(JSON.stringify([valid, valid]));
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.length, 2);
});

test('пустой массив допустим', () => {
  const result = parsePostsPayload('[]');
  assert.equal(result.ok, true);
  if (result.ok) assert.deepEqual(result.value, []);
});

test('поэлементная валидация указывает индексы', () => {
  const result = parsePostsPayload(JSON.stringify([valid, { title: '' }, 42]));
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.deepEqual(result.details?.map((issue) => issue.index), [1, 2]);
  }
});

test('слишком много элементов → ошибка', () => {
  const payload = JSON.stringify(Array.from({ length: MAX_IMPORT_ITEMS + 1 }, () => valid));
  const result = parsePostsPayload(payload);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.error, /max 500/);
});
