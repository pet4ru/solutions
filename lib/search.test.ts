import { test } from 'node:test';
import assert from 'node:assert/strict';
import { likePattern } from './search';

test('пустой запрос не фильтрует список', () => {
  assert.equal(likePattern(''), null);
  assert.equal(likePattern('   '), null);
});

test('обрезает пробелы и оборачивает в проценты', () => {
  assert.equal(likePattern('  кот  '), '%кот%');
});

test('экранирует спецсимволы LIKE', () => {
  assert.equal(likePattern('100%'), '%100\\%%');
  assert.equal(likePattern('a_b'), '%a\\_b%');
  assert.equal(likePattern('c\\d'), '%c\\\\d%');
});
