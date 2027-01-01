import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  address,
  createKeyPairSignerFromPrivateKeyBytes,
  generateKeyPairSigner,
  getSignatureFromTransaction,
  lamports,
} from '@solana/kit';
import { FailedTransactionMetadata, LiteSVM } from 'litesvm';
import { signMemo } from '../api/_solana.js';
import { keyFor, seal } from '../api/_session.js';
import { witness } from '../api/witness.js';
import { findWitnesses } from '../src/data/chain.js';
import { hideName, readName, witnessAddress } from '../src/data/witness.js';
import handler, { makePromise } from '../api/promise.js';
import { newestCommits } from '../src/data/github.js';
import {
  YEAR,
  checkPromise,
  fingerprint,
  packPromise,
  unpackPromise,
  validIds,
} from '../src/data/promises.js';

const SIGNATURE = '5'.repeat(88);
const quiet = { active: [], night: 0, message: undefined };
const made = '2027-01-01T12:00:00.000Z';

test('a promise lands on Solana and can be read back', async () => {
  const svm = new LiteSVM();
  const signer = await generateKeyPairSigner();
  svm.airdrop(signer.address, lamports(1_000_000_000n));
  let logs;
  const promise = await makePromise({ login: 'valerie-ekeigwe', ids: ['gap', 'weekly'] }, async (memo) => {
    const blockhash = { blockhash: svm.latestBlockhash(), lastValidBlockHeight: 1000n };
    const tx = await signMemo(memo, signer, blockhash);
    const result = svm.sendTransaction(tx);
    assert.ok(!(result instanceof FailedTransactionMetadata), String(result));
    logs = result.logs().join('\n');
    return getSignatureFromTransaction(tx);
  });
  assert.ok(logs.includes(await fingerprint(promise)));
  assert.ok(!logs.includes('valerie'));
  assert.deepEqual(unpackPromise(packPromise(promise)), promise);
});

test('changing anything breaks the fingerprint', async () => {
  const p = { login: 'me', ids: ['gap'], made, salt: 'a'.repeat(32) };
  const real = await fingerprint(p);
  for (const change of [
    { login: 'you' },
    { ids: ['rest'] },
    { made: '2027-02-01T12:00:00.000Z' },
    { salt: 'b'.repeat(32) },
  ])
    assert.notEqual(await fingerprint({ ...p, ...change }), real);
});

test('bad links are refused', () => {
  const p = { login: 'me', ids: ['gap'], made, salt: 'a'.repeat(32), signature: SIGNATURE };
  assert.ok(unpackPromise(packPromise(p)));
  assert.equal(unpackPromise(packPromise({ ...p, login: '<img>' })), null);
  assert.equal(unpackPromise(packPromise({ ...p, ids: ['constructor'] })), null);
  assert.equal(unpackPromise('nonsense'), null);
  assert.equal(validIds(['gap', 'gap']), false);
});

test('knows when you broke it', () => {
  const now = Date.parse('2027-02-01T12:00:00Z');
  const p = { ids: ['gap', 'weekly', 'finish'], made };
  assert.deepEqual(
    checkPromise(p, quiet, now).map((r) => r.kept),
    [false, false, null],
  );
  const busy = { ...quiet, active: ['2027-01-03', '2027-01-10', '2027-01-17', '2027-01-24', '2027-01-31'] };
  assert.deepEqual(
    checkPromise(p, busy, now).map((r) => r.kept),
    [true, true, null],
  );
});

test('the test wallet is always the same one', async () => {
  process.env.GITHUB_CLIENT_SECRET = 'shh';
  const a = await createKeyPairSignerFromPrivateKeyBytes(new Uint8Array(keyFor('solana devnet wallet')));
  const b = await createKeyPairSignerFromPrivateKeyBytes(new Uint8Array(keyFor('solana devnet wallet')));
  assert.equal(a.address, b.address);
  assert.notDeepEqual(keyFor('cookie'), keyFor('solana devnet wallet'));
});

async function post(body, headers = {}) {
  const res = {
    setHeader() {},
    status(c) {
      this.code = c;
      return this;
    },
    json(sent) {
      this.sent = sent;
    },
  };
  const host = { host: 'x.test', origin: 'https://x.test' };
  await handler({ method: 'POST', headers: { ...host, ...headers }, body }, res);
  return res;
}

test('you can only promise as yourself', async () => {
  process.env.SITE_URL = 'https://x.test';
  process.env.GITHUB_CLIENT_SECRET = 'shh';
  const cookie = `ci_me=${seal({ login: 'me', until: Date.now() + 1000 })}`;
  const old = `ci_me=${seal({ login: 'me', until: Date.now() - 1000 })}`;
  assert.equal((await post({ as: 'me', ids: ['gap'] }, { origin: 'https://evil.test' })).code, 403);
  assert.equal((await post({ as: 'me', ids: ['nope'] }, { cookie })).code, 400);
  assert.equal((await post({ as: 'me', ids: ['gap'] })).code, 401);
  assert.equal((await post({ as: 'me', ids: ['gap'] }, { cookie: old })).code, 401);
  assert.equal((await post({ as: 'me', ids: ['gap'] }, { cookie: 'ci_me=made-up' })).code, 401);
  const other = await post({ as: 'my-friend', ids: ['gap'] }, { cookie });
  assert.deepEqual([other.code, other.sent.error], [403, 'not-you']);
});

test('a promise is checked against 2027, never last year', async () => {
  const asked = [];
  globalThis.fetch = (url) => {
    asked.push(decodeURIComponent(url));
    const body = url.includes('/search/') ? { total_count: 0, items: [] } : [];
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });
  };
  await newestCommits('me', YEAR);
  assert.ok(asked.some((u) => u.includes('author-date:2027-01-01..2027-12-31')));
  assert.ok(!asked.some((u) => u.includes('/api/public')));
});

test('a witness can be found again, but only with the link', async () => {
  const promise = { login: 'me', ids: ['gap'], made, salt: 'a'.repeat(32), signature: SIGNATURE };
  const svm = new LiteSVM();
  const signer = await generateKeyPairSigner();
  svm.airdrop(signer.address, lamports(1_000_000_000n));
  const tag = await witnessAddress(promise);
  const blockhash = { blockhash: svm.latestBlockhash(), lastValidBlockHeight: 1000n };
  const tx = await signMemo(await hideName(promise, 'my-friend'), signer, blockhash, address(tag));
  const result = svm.sendTransaction(tx);
  assert.ok(!(result instanceof FailedTransactionMetadata), String(result));
  const logs = result.logs().join('\n');
  assert.ok(!logs.includes('my-friend'));
  assert.equal(await readName(promise, logs), 'my-friend');
  assert.equal(await readName({ ...promise, salt: 'b'.repeat(32) }, logs), null);
  assert.equal(await readName({ ...promise, signature: '4'.repeat(88) }, logs), null);
});

test("you can't witness your own promise", async () => {
  assert.equal(await witness({ login: 'Me', ids: ['gap'], made, signature: SIGNATURE }, 'me'), 'yourself');
});

test('witnesses somebody else paid for are ignored', async () => {
  const promise = { login: 'me', ids: ['gap'], made, salt: 'a'.repeat(32), signature: SIGNATURE };
  const memo = { real: await hideName(promise, 'my-friend'), fake: await hideName(promise, 'not-real') };
  globalThis.fetch = (_, { body }) => {
    const { method, params } = JSON.parse(body);
    const tx = (key) => ({
      blockTime: 1,
      meta: { logMessages: [`Program log: Memo (len 9): "${memo[key]}"`] },
      transaction: { message: { accountKeys: [{ pubkey: key === 'real' ? 'OURS' : 'THEIRS' }] } },
    });
    const list = [{ signature: 'real' }, { signature: 'fake' }];
    const result = method === 'getSignaturesForAddress' ? list : tx(params[0]);
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ result }) });
  };
  assert.deepEqual(await findWitnesses(promise, 'OURS'), [{ login: 'my-friend', when: 1000 }]);
});
