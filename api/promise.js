import { randomBytes } from 'node:crypto';
import { fingerprint, validIds } from '../src/data/promises.js';
import { limiter } from './_limit.js';
import { siteUrl } from './_session.js';
import { wallet, writeMemo } from './_solana.js';

const tooMany = limiter(5);

export async function makePromise({ login, ids }, write = writeMemo) {
  const promise = { login, ids, made: new Date().toISOString(), salt: randomBytes(16).toString('hex') };
  return { ...promise, signature: await write(await fingerprint(promise)) };
}

// the test wallet that pays for promises. its address is public, so it's fine to show
async function showWallet(res) {
  try {
    res.status(200).json(await wallet());
  } catch (error) {
    console.error('wallet failed:', error.message);
    res.status(503).json({ error: 'off' });
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return showWallet(res);
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (req.headers.origin !== `https://${req.headers.host}` && req.headers.origin !== siteUrl())
    return res.status(403).json({ error: 'origin' });
  const { login, ids } = req.body || {};
  if (typeof login !== 'string' || !/^[a-z\d][a-z\d-]{0,38}$/i.test(login) || !validIds(ids))
    return res.status(400).json({ error: 'promise' });
  if (tooMany(req)) return res.status(429).json({ error: 'slow' });
  try {
    res.status(200).json(await makePromise({ login, ids }));
  } catch (error) {
    console.error('promise failed:', error.message);
    res.status(502).json({ error: 'solana' });
  }
}
