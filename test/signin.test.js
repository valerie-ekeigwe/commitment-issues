import { test } from 'node:test';
import assert from 'node:assert/strict';
import { open, seal } from '../api/_session.js';
import login from '../api/login.js';
import callback from '../api/callback.js';
import year from '../api/year.js';

Object.assign(process.env, {
  SESSION_SECRET: 'test',
  SITE_URL: 'https://x.test',
  GITHUB_CLIENT_ID: 'id',
  GITHUB_CLIENT_SECRET: 'shh',
});

const reply = () => ({
  headers: {},
  setHeader(k, v) {
    this.headers[k] = v;
  },
  writeHead(code, h) {
    this.code = code;
    Object.assign(this.headers, h);
  },
  end() {},
  status(code) {
    this.code = code;
    return this;
  },
  json(body) {
    this.body = body;
  },
});
const json = (body) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) });
const sent = (res) => res.headers['Set-Cookie'].map((c) => c.split(';')[0]).join('; ');

test('a changed cookie does not open', () => {
  const s = seal({ token: 't' });
  assert.deepEqual(open(s), { token: 't' });
  assert.equal(open(s.slice(0, -2) + 'zz'), null);
});

test('sign-in comes back to the same browser', async () => {
  const a = reply();
  login({ headers: {} }, a);
  const state = new URL(a.headers.Location).searchParams.get('state');
  globalThis.fetch = (url) =>
    json(url.includes('access_token') ? { access_token: 'ghu_x' } : { total_count: 1 });

  const b = reply();
  await callback({ url: `/api/callback?code=c&state=${state}`, headers: { cookie: sent(a) } }, b);
  assert.equal(b.headers.Location, '/#mine');
  assert.ok(!sent(b).includes('ghu_x'));

  const c = reply();
  await callback({ url: '/api/callback?code=c&state=wrong', headers: { cookie: sent(a) } }, c);
  assert.equal(c.headers.Location, '/#signin-failed');
});

test('no session, no year', async () => {
  const r = reply();
  await year({ headers: {} }, r);
  assert.equal(r.code, 401);
});

test('only asks GitHub about the signed-in person', async () => {
  const asked = [];
  globalThis.fetch = (_, { body }) => {
    const q = JSON.parse(body);
    asked.push(q);
    const c = (oid) => ({
      oid,
      authoredDate: '2026-02-01T10:00:00Z',
      additions: 2,
      deletions: 1,
      messageHeadline: 'hi',
    });
    return json({
      data: q.query.includes('viewer')
        ? {
            viewer: {
              id: 'ME',
              login: 'me',
              repositories: {
                pageInfo: {},
                nodes: [
                  {
                    id: 'R',
                    nameWithOwner: 'me/r',
                    name: 'r',
                    isPrivate: true,
                    createdAt: '2026-01-01',
                    pushedAt: '2026-03-01',
                    languages: { edges: [{ size: 5, node: { name: 'Swift' } }] },
                  },
                ],
              },
            },
          }
        : {
            node: {
              defaultBranchRef: { target: { history: { pageInfo: {}, nodes: [c('1')] } } },
              refs: {
                nodes: [
                  { name: 'main', target: { history: { nodes: [c('1')] } } },
                  { name: 'check', target: { history: { nodes: [c('2')] } } },
                  { name: 'gh-pages', target: { history: { nodes: [c('3')] } } },
                ],
              },
            },
          },
    });
  };
  const r = reply();
  await year({ headers: { cookie: `ci_session=${seal({ token: 't', until: Date.now() + 1000 })}` } }, r);
  assert.equal(r.code, 200);
  assert.equal(r.body.commits.length, 2);
  assert.equal(asked[1].variables.me, 'ME');
});
