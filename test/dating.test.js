import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bombshell, busiestDate, couples, flings, ick, parents, typeOnPaper } from '../src/data/dating.js';
import { readYear } from '../src/data/engine.js';

const demo = JSON.parse(readFileSync(new URL('../demo/valerie.json', import.meta.url)));
const me = readYear(demo, true);

test('knows who walked in on who', () => {
  const b = bombshell(me);
  assert.deepEqual([b.old, b.fresh, b.met, b.days], ['Blueprint', 'ASHA', '2026-06-05', 23]);
});

test('knows who you were with each month', () => {
  const { list, changes, single } = couples(me);
  assert.deepEqual(
    list.map((x) => x.name),
    [null, 'Blueprint', 'ASHA', null, 'Contribution Sky', 'Keepsake'],
  );
  assert.equal(
    list.reduce((sum, x) => sum + x.months, 0),
    12,
  );
  assert.deepEqual([changes, single], [3, 8]);
});

test('counts the ones you never got serious with', () => {
  assert.deepEqual(flings(me).sort(), ['Envoy', 'Huddle', 'Shelfie', 'Still']);
  assert.equal(busiestDate(me).day, '2026-12-25');
  assert.equal(busiestDate(me).names.length, 6);
  assert.equal(ick(me).word, 'fix');
  assert.equal(typeOnPaper(me).list.length, 4);
});

test('someone with one commit gets none of it', () => {
  const quiet = readYear(
    {
      login: 'me',
      tz: 'UTC',
      repos: { 'me/a': { name: 'a', langs: {} } },
      commits: [['2026-03-01T12:00:00Z', 'me/a', 1, 0, 'hi']],
    },
    true,
  );
  for (const joke of [bombshell, busiestDate, couples, flings, ick, parents, typeOnPaper])
    assert.equal(joke(quiet), null);
});

test('meets the parents', () => {
  const repos = { 'them/big': { name: 'big', langs: {}, mine: false } };
  const commits = ['a', 'b', 'c'].map((m, i) => [`2026-03-0${i + 1}T12:00:00Z`, 'them/big', 1, 0, m]);
  const y = readYear({ login: 'me', tz: 'UTC', repos, commits }, true);
  assert.deepEqual(parents(y), { family: 'them', name: 'big', count: 3 });
});
