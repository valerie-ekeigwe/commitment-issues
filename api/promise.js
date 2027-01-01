import { randomBytes } from 'node:crypto';
import { fingerprint, validIds } from '../src/data/promises.js';
import { writeMemo } from './_solana.js';

const recent = new Map();

// enough to stop someone leaning on the button and emptying the test wallet
function tooMany(ip) {
  const now = Date.now();
  const times = (recent.get(ip) || []).filter((t) => now - t < 6e5);
  recent.set(ip, [...times, now]);
  if (recent.size > 5000) recent.clear();
  return times.length >= 5;
}

export async function makePromise({ login, ids }, write = writeMemo) {
  const promise = { login, ids, made: new Date().toISOString(), salt: randomBytes(16).toString('hex') };
  return { ...promise, signature: await write(await fingerprint(promise)) };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (req.headers.origin !== process.env.SITE_URL) return res.status(403).json({ error: 'origin' });
  const { login, ids } = req.body || {};
  if (typeof login !== 'string' || !/^[a-z\d][a-z\d-]{0,38}$/i.test(login) || !validIds(ids))
    return res.status(400).json({ error: 'promise' });
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0];
  if (tooMany(ip)) return res.status(429).json({ error: 'slow' });
  try {
    res.status(200).json(await makePromise({ login, ids }));
  } catch (error) {
    console.error('promise failed:', error.message);
    res.status(502).json({ error: 'solana' });
  }
}
