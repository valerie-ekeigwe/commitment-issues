import { randomBytes } from 'node:crypto';
import { CHOICES, CLOSES, ballot, ballotBox } from '../src/data/votes.js';
import { limiter } from './_limit.js';
import { cookie, fromOurSite, readCookie, seal } from './_session.js';
import { signText, writeMemo } from './_solana.js';

const tooMany = limiter(5);
const TWO_MONTHS = 60 * 60 * 24 * 60;

export async function castVote(choice, sign = signText, write = writeMemo) {
  const vote = ballot(choice, randomBytes(8).toString('hex'));
  return write(`${vote}:${await sign(vote)}`, await ballotBox());
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!fromOurSite(req)) return res.status(403).json({ error: 'origin' });
  const choice = req.body?.choice;
  if (!CHOICES.includes(choice)) return res.status(400).json({ error: 'choice' });
  if (Date.now() >= CLOSES) return res.status(410).json({ error: 'closed' });
  const before = readCookie(req, 'ci_vote');
  if (before) return res.status(409).json({ error: 'voted', choice: before });
  if (tooMany(req)) return res.status(429).json({ error: 'slow' });
  try {
    await castVote(choice);
    res.setHeader('Set-Cookie', cookie('ci_vote', seal(choice), TWO_MONTHS));
    res.status(200).json({ choice });
  } catch (error) {
    console.error('vote failed:', error.message);
    res.status(502).json({ error: 'solana' });
  }
}
