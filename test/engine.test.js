import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readYear } from '../src/data/engine.js';

const repo = (name, more) => ({ name, langs: {}, private: false, isNew: true, ...more });
const year = (repos, commits, tz = 'UTC') => ({ login: 'me', tz, repos, commits });

test('finds the longest gap', () => {
  const y = readYear(
    year({ a: repo('a') }, [
      ['2026-06-12T12:00:00Z', 'a', 1, 0, 'one'],
      ['2026-11-18T12:00:00Z', 'a', 1, 0, 'two'],
    ]),
  );
  assert.equal(y.gap.days, 159);
  assert.equal(y.scores[0][0], 'The Vanisher');
});

test('private commits stay out unless asked for', () => {
  const d = year({ a: repo('a'), b: repo('b', { private: true }) }, [
    ['2026-01-01T12:00:00Z', 'a', 1, 0, 'x'],
    ['2026-01-02T12:00:00Z', 'b', 1, 0, 'secret'],
  ]);
  assert.ok(!JSON.stringify(readYear(d, false)).includes('secret'));
  assert.equal(readYear(d, true).commits.length, 2);
});

test('days follow your own clock', () => {
  const y = readYear(
    year({ a: repo('a') }, [['2026-12-25T04:44:00Z', 'a', 1, 0, 'late']], 'America/Toronto'),
  );
  assert.deepEqual(y.active, ['2026-12-24']);
});

test('daily bots are not you', () => {
  const bot = Array.from({ length: 30 }, (_, i) => [
    `2026-01-${String(i + 1).padStart(2, '0')}T12:00:00Z`,
    'them/list',
    null,
    null,
    'auto-update',
  ]);
  const y = readYear(
    year({ 'them/list': repo('list', { mine: false }), a: repo('a') }, [
      ...bot,
      ['2026-03-01T12:00:00Z', 'a', 1, 0, 'me'],
    ]),
  );
  assert.equal(y.commits.length, 1);
  assert.equal(y.robots, 30);
});

test('node_modules does not count as writing', () => {
  const y = readYear(year({ a: repo('a') }, [['2026-01-01T12:00:00Z', 'a', 117000, 0, 'oops']]));
  assert.equal(y.added, 0);
});

test('the demo names private projects but keeps their messages', () => {
  const d = JSON.parse(readFileSync(new URL('../demo/valerie.json', import.meta.url)));
  const said = d.commits.filter((c) => d.repos[c[1]].private).map((c) => c[4]);
  assert.deepEqual([...new Set(said)].sort(), ['', 'look again']);
  const y = readYear(d, true);
  assert.equal(y.commits.length, 106);
  assert.deepEqual(y.message, ['look again', 13]);
  assert.equal(y.longest.days, 497);
});

test('finds the day you deleted the most', () => {
  const y = readYear(
    year({ a: repo('a') }, [
      ['2026-01-01T12:00:00Z', 'a', 0, 10, 'x'],
      ['2026-01-02T12:00:00Z', 'a', 0, 400, 'y'],
    ]),
  );
  assert.deepEqual(y.clearout, { day: '2026-01-02', deleted: 400, name: 'a' });
});

// six made-up people who each do one thing more than everyone else
test('different people get different characters', () => {
  const days = (n, every, hour = 12) =>
    Array.from({ length: n }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i * every, hour)).toISOString());
  const who = (repos, commits, all = false) =>
    readYear(
      year(
        repos,
        commits.map(([at, r], i) => [at, r, 1, 0, `n${i}`]),
      ),
      all,
    ).scores[0][0];
  const many = (n, more) =>
    Object.fromEntries(Array.from({ length: n }, (_, i) => [`r${i}`, repo(`r${i}`, more)]));
  const spread = (list, n) => list.map((at, i) => [at, `r${i % n}`]);
  const old = { isNew: false };

  assert.equal(
    who(many(4, old), spread(['2026-01-05T12:00:00Z', '2026-08-05T12:00:00Z'], 4)),
    'The Vanisher',
  );
  assert.equal(who(many(30), spread(days(60, 5), 30)), 'Serial Starter');
  assert.equal(who(many(6, old), spread(days(60, 5, 2), 6)), 'Night Shift');
  assert.equal(who(many(1, old), spread(days(60, 5), 1)), 'Lifer');
  assert.equal(who(many(8, old), spread(days(300, 1), 8)), 'Clockwork');
  assert.equal(who(many(8, { private: true, isNew: false }), spread(days(60, 5), 8), true), 'Secret Builder');
});
