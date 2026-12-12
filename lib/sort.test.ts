import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSort, postOrderBy } from './sort';

test('sort: неизвестное значение сводится к дате', () => {
  assert.equal(parseSort(null), 'date');
  assert.equal(parseSort(undefined), 'date');
  assert.equal(parseSort(''), 'date');
  assert.equal(parseSort('bogus'), 'date');
  assert.equal(parseSort('created_at; DROP TABLE posts'), 'date');
});

test('sort: известные значения проходят whitelist', () => {
  assert.equal(parseSort('date'), 'date');
  assert.equal(parseSort('title'), 'title');
  assert.equal(postOrderBy('date'), 'created_at DESC');
  assert.equal(postOrderBy('title'), 'title ASC');
});
