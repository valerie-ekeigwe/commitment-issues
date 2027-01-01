import { test } from 'node:test';
import assert from 'node:assert/strict';
import { open, seal } from '../api/_session.js';
import login from '../api/login.js';
import callback from '../api/callback.js';
import year from '../api/year.js';
import publicYear from '../api/public.js';

Object.assign(process.env, {
  SITE_URL: 'https://x.test',
  GITHUB_CLIENT_ID: 'id',
  GITHUB_CLIENT_SECRET: 'shh',
  GITHUB_TOKEN: 'public',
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
  login({ url: '/api/login', headers: {} }, a);
  const state = new URL(a.headers.Location).searchParams.get('state');
  globalThis.fetch = (url) =>
    json(url.includes('access_token') ? { access_token: 'ghu_x' } : { login: 'me' });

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

test('picking repos signs you in on the same GitHub page', async () => {
  const a = reply();
  login({ url: '/api/login?repos', headers: {} }, a);
  const to = new URL(a.headers.Location);
  assert.equal(to.pathname, '/apps/commitment-issues-2026/installations/new');
  let sentBody;
  globalThis.fetch = (url, { body }) => {
    if (url.endsWith('/user')) return json({ login: 'me' });
    sentBody = JSON.parse(body);
    return json({ access_token: 'ghu_x' });
  };
  const b = reply();
  const back = `/api/callback?code=c&installation_id=1&state=${to.searchParams.get('state')}`;
  await callback({ url: back, headers: { cookie: sent(a) } }, b);
  assert.equal(b.headers.Location, '/#mine');
  assert.equal(sentBody.code_verifier, undefined);
});

test("signing in to promise won't do it for anyone else", async () => {
  const a = reply();
  const url = '/api/login?promise=gap&as=my-friend';
  login({ url, headers: { 'sec-fetch-site': 'same-origin' } }, a);
  const state = new URL(a.headers.Location).searchParams.get('state');
  globalThis.fetch = (to) => json(to.includes('access_token') ? { access_token: 'ghu_x' } : { login: 'me' });
  const b = reply();
  await callback({ url: `/api/callback?code=c&state=${state}`, headers: { cookie: sent(a) } }, b);
  assert.equal(b.headers.Location, '/#not-you');

  const c = reply();
  login({ url: '/api/login?promise=gap&as=me', headers: { 'sec-fetch-site': 'cross-site' } }, c);
  assert.equal(open(sent(c).replace('ci_login=', '')).promise, undefined);
});

test('signing in from a preview address starts again on the main one', () => {
  const r = reply();
  login({ url: '/api/login?repos', headers: { host: 'preview.test' } }, r);
  assert.equal(r.headers.Location, 'https://x.test/api/login?repos');
});

test('nobody sees a crash page when the keys are missing', () => {
  const { GITHUB_CLIENT_ID: id } = process.env;
  delete process.env.GITHUB_CLIENT_ID;
  const r = reply();
  login({ url: '/api/login', headers: {} }, r);
  process.env.GITHUB_CLIENT_ID = id;
  assert.equal(r.headers.Location, '/#signin-off');
});

const repo = (name, more) => ({
  id: name,
  nameWithOwner: name,
  name: name.split('/')[1],
  owner: { login: name.split('/')[0] },
  isPrivate: false,
  createdAt: '2026-01-01T00:00:00Z',
  pushedAt: '2026-03-01T00:00:00Z',
  languages: { edges: [{ size: 5, node: { name: 'Swift' } }] },
  ...more,
});
const commit = (oid, at = '2026-02-01T10:00:00Z') => ({
  oid,
  authoredDate: at,
  committedDate: at,
  additions: 2,
  deletions: 1,
  messageHeadline: 'hi',
});
const page = (nodes, next = false) => ({
  defaultBranchRef: { target: { history: { pageInfo: { hasNextPage: next, endCursor: 'x' }, nodes } } },
});

// a small GitHub that answers the two kinds of question we ask
function fakeGitHub(own, others, answer) {
  const asked = [];
  asked.cancelled = [];
  globalThis.fetch = (url, { body, headers, method }) => {
    if (method === 'DELETE') {
      asked.cancelled.push(JSON.parse(body).access_token);
      return json({});
    }
    const q = { ...JSON.parse(body), token: headers.Authorization };
    asked.push(q);
    if (q.variables.repo) return json({ data: { node: answer(q.variables, q.query) } });
    const me = {
      id: 'ME',
      login: 'me',
      contributionsCollection: { commitContributionsByRepository: others.map((r) => ({ repository: r })) },
      repositories: { nodes: own },
    };
    return json({ data: q.query.includes('viewer') ? { viewer: me } : { user: me } });
  };
  return asked;
}

test('your own year only asks about you, and counts a commit once', async () => {
  const branches = {
    nodes: [
      { name: 'main', target: { history: { nodes: [commit('1')] } } },
      { name: 'check', target: { history: { nodes: [commit('2')] } } },
      { name: 'gh-pages', target: { history: { nodes: [commit('3')] } } },
    ],
  };
  const asked = fakeGitHub([repo('me/r', { isPrivate: true })], [], () => ({
    ...page([commit('1')]),
    refs: branches,
  }));
  const r = reply();
  await year({ headers: { cookie: `ci_session=${seal({ token: 't', until: Date.now() + 1000 })}` } }, r);
  assert.equal(r.code, 200);
  assert.equal(r.body.commits.length, 2);
  assert.ok(asked[0].query.includes('viewer') && !asked[0].query.includes('user(login'));
  assert.equal(asked[1].variables.me, 'ME');
  assert.deepEqual(asked.cancelled, ['t']);
  assert.ok(asked.every((q) => q.token === 'Bearer t'));
});

test('anyone else only gets public repos, kept for a day', async () => {
  const asked = fakeGitHub(
    [repo('me/r'), repo('me/secret', { isPrivate: true })],
    [repo('them/big')],
    ({ repo: id }) => page([commit(id), commit(`${id} old`, '2022-07-09T03:35:18Z')]),
  );
  const r = reply();
  await publicYear({ url: '/api/public?login=me', headers: {} }, r);
  assert.deepEqual(Object.keys(r.body.repos).sort(), ['me/r', 'them/big']);
  assert.equal(r.body.repos['them/big'].mine, false);
  assert.equal(r.body.commits.length, 2);
  assert.match(r.headers['Cache-Control'], /s-maxage=86400/);
  assert.ok(asked.every((q) => q.token === 'Bearer public'));
  assert.match(asked[0].query, /privacy: PUBLIC/);
});

test('a slow repo is read again without line counts', async () => {
  fakeGitHub([repo('me/huge')], [], (_, query) => {
    if (query.includes('additions')) throw new Error('timed out');
    return page([{ ...commit('1'), additions: undefined, deletions: undefined }]);
  });
  const r = reply();
  await publicYear({ url: '/api/public?login=me', headers: {} }, r);
  assert.deepEqual(r.body.commits[0].slice(2, 4), [null, null]);
});

test('a repo too big to finish never makes up a gap', async () => {
  let n = 0;
  fakeGitHub([repo('me/huge'), repo('me/small')], [], ({ repo: id }) =>
    id === 'me/small'
      ? page([commit('old', '2026-01-02T10:00:00Z'), commit('new', '2026-12-20T10:00:00Z')])
      : page(
          Array.from({ length: 100 }, () => commit(`h${++n}`, '2026-12-01T10:00:00Z')),
          true,
        ),
  );
  const r = reply();
  await publicYear({ url: '/api/public?login=me', headers: {} }, r);
  assert.equal(r.body.partial, true);
  assert.ok(!r.body.commits.some(([at]) => at.startsWith('2026-01')));
  assert.ok(r.body.commits.some(([at]) => at.startsWith('2026-12-20')));
});
