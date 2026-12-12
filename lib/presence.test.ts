import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enterPresence, presenceCount, resetPresence, watchPresence } from './presence';

test('вход и выход меняют счётчик онлайн', () => {
  resetPresence();
  const leave = enterPresence();
  assert.equal(presenceCount(), 1);
  leave();
  assert.equal(presenceCount(), 0);
});

test('повторный выход не уменьшает счётчик дважды', () => {
  resetPresence();
  const leave = enterPresence();
  leave();
  leave();
  assert.equal(presenceCount(), 0);
});

test('подписчики получают новое значение', () => {
  resetPresence();
  const seen: number[] = [];
  const unwatch = watchPresence((online) => seen.push(online));

  const leave = enterPresence();
  leave();
  unwatch();

  assert.deepEqual(seen, [1, 0]);
});

test('после отписки обновления не приходят', () => {
  resetPresence();
  let calls = 0;
  const unwatch = watchPresence(() => {
    calls += 1;
  });
  unwatch();

  enterPresence();
  assert.equal(calls, 0);
});
