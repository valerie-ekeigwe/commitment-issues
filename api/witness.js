import { findWitnesses, readMemo } from '../src/data/chain.js';
import { fingerprint, unpackPromise } from '../src/data/promises.js';
import { MOST_WITNESSES, hideName, witnessAddress } from '../src/data/witness.js';
import { limiter } from './_limit.js';
import { fromOurSite, whoIsSignedIn } from './_session.js';
import { wallet, writeMemo } from './_solana.js';

const tooMany = limiter(5);

// returns what went wrong, or nothing if they're now a witness
export async function witness(promise, login) {
  if (login.toLowerCase() === promise.login.toLowerCase()) return 'yourself';
  const saved = await readMemo(promise.signature);
  if (!saved?.memos.includes(await fingerprint(promise))) return 'no-promise';

  const { address } = await wallet();
  const already = await findWitnesses(promise, address);
  if (already.some((w) => w.login === login)) return;
  if (already.length >= MOST_WITNESSES) return 'full';
  await writeMemo(await hideName(promise, login), await witnessAddress(promise));
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!fromOurSite(req)) return res.status(403).json({ error: 'origin' });
  const promise = unpackPromise(String(req.body?.promise));
  if (!promise) return res.status(400).json({ error: 'no-promise' });
  const login = whoIsSignedIn(req);
  if (!login) return res.status(401).json({ error: 'signin' });
  if (tooMany(req)) return res.status(429).json({ error: 'slow' });
  try {
    const problem = await witness(promise, login);
    if (problem) return res.status(409).json({ error: problem });
    res.status(200).json({ login });
  } catch (error) {
    console.error('witness failed:', error.message);
    res.status(502).json({ error: 'solana' });
  }
}
