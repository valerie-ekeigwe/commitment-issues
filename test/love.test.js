import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readYear } from '../src/data/engine.js';
import { attachment, githubAge, theEx } from '../src/data/love.js';

const demo = JSON.parse(readFileSync(new URL('../demo/valerie.json', import.meta.url)));
const me = readYear(demo, true);

const steady = readYear({
  login: 'me',
  tz: 'UTC',
  repos: { a: { name: 'a', langs: { Rust: 1 }, isNew: true } },
  commits: Array.from({ length: 50 }, (_, i) => [
    new Date(Date.UTC(2026, 0, 1 + i * 7, 12)).toISOString(),
    'a',
    1,
    0,
    `n${i}`,
  ]),
});

test('knows who leaves and who stays', () => {
  assert.equal(attachment(me).name, 'Anxious avoidant');
  assert.equal(attachment(steady).name, 'Secure');
});

test('averages the age of your languages', () => {
  assert.equal(githubAge(me), 22);
  assert.equal(githubAge(steady), 11);
});

test('the one you left longest ago texts first', () => {
  assert.deepEqual(theEx(me, Date.parse('2027-01-01T12:00:00Z')), {
    name: 'ASHA',
    days: 203,
    rival: 'Keepsake',
  });
  assert.equal(theEx(steady, Date.parse('2026-12-20T12:00:00Z')), null);
});
