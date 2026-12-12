import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_TAGS, MAX_TAG_LENGTH, parseTags, parsePostTags } from './tags';

test('разбирает строку через запятую', () => {
  assert.deepEqual(parseTags('js, pg ,  react'), ['js', 'pg', 'react']);
});

test('пустой тег игнорируется', () => {
  assert.deepEqual(parseTags(''), []);
  assert.deepEqual(parseTags(' , ,  '), []);
  assert.deepEqual(parseTags('js,,pg,'), ['js', 'pg']);
  assert.deepEqual(parseTags(undefined), []);
});

test('дубли удаляются, регистр приводится к нижнему', () => {
  assert.deepEqual(parseTags('JS, js, Js'), ['js']);
});

test('не больше MAX_TAGS тегов и ограничение длины', () => {
  assert.equal(parseTags('a,b,c,d,e,f,g').length, MAX_TAGS);
  assert.equal(parseTags('x'.repeat(100))[0].length, MAX_TAG_LENGTH);
});

test('parsePostTags берёт tags из тела запроса', () => {
  assert.deepEqual(parsePostTags({ tags: ['Go', 'SQL'] }), ['go', 'sql']);
  assert.deepEqual(parsePostTags({ tags: 'a, b' }), ['a', 'b']);
  assert.deepEqual(parsePostTags({}), []);
  assert.deepEqual(parsePostTags(null), []);
  assert.deepEqual(parsePostTags({ tags: 42 }), []);
});
