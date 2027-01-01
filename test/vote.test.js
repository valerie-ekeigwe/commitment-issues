import test from 'node:test';
import assert from 'node:assert/strict';
import vote, { castVote } from '../api/vote.js';
import { ballot, ballotBox, countVotes } from '../src/data/votes.js';
import { base58 } from '../src/data/witness.js';

const { publicKey, privateKey } = await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify']);
const wallet = base58(new Uint8Array(await crypto.subtle.exportKey('raw', publicKey)));
const sign = async (text) =>
  Buffer.from(await crypto.subtle.sign('Ed25519', privateKey, new TextEncoder().encode(text))).toString(
    'base64url',
  );

const JAN_10 = 1799600000;
const chain = [];
const put = (memo, more) =>
  chain.push({ memo: `[${memo.length}] ${memo}`, err: null, blockTime: JAN_10, ...more });
globalThis.fetch = async () => ({ ok: true, json: async () => ({ result: chain }) });

const call = async (req) => {
  const res = { setHeader() {} };
  res.status = (code) => ({ json: (body) => Object.assign(res, { code, body }) });
  await vote({ headers: { host: 'x.app', origin: 'https://x.app' }, method: 'POST', ...req }, res);
  return res;
};

test('counts the votes this site signed', async () => {
  for (const choice of ['kobo', 'kobo', 'still']) await castVote(choice, sign, put);
  const votes = await countVotes(wallet);
  assert.equal(votes.kobo, 2);
  assert.equal(votes.still, 1);
  assert.equal(votes.huddle, 0);
});

test('a fake, copied, failed or late vote counts for nothing', async () => {
  const before = await countVotes(wallet);
  const real = chain[0].memo;
  put(real);
  put(real.replace('kobo', 'shelfie'));
  put(`${ballot('pandem', 'ab'.repeat(8))}:${'A'.repeat(86)}`);
  const good = ballot('still', 'cd'.repeat(8));
  const signed = `${good}:${await sign(good)}`;
  put(signed, { err: { some: 'error' } });
  put(signed, { blockTime: JAN_10 + 90 * 86400 });
  assert.deepEqual(await countVotes(wallet), before);
  put(signed);
  assert.equal((await countVotes(wallet)).still, before.still + 1);
});

test('the ballot box is a real solana address', async () => {
  assert.match(await ballotBox(), /^[1-9A-HJ-NP-Za-km-z]{43,44}$/);
});

test('only takes real choices, from this site', async () => {
  const evil = { host: 'x.app', origin: 'https://evil.app' };
  assert.equal((await call({ body: { choice: 'yacht' } })).code, 400);
  assert.equal((await call({ body: { choice: 'kobo' }, headers: evil })).code, 403);
  assert.equal((await call({ method: 'GET' })).code, 405);
});
