import { collect } from './_github.js';
import { limiter } from './_limit.js';

const tooMany = limiter(20);
const DAY = 86400;

// anyone's public year. Vercel keeps the answer for a day, so asking twice costs nothing
export default async function publicYear(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const login = new URL(req.url, 'http://x').searchParams.get('login') || '';
  if (!/^[a-z\d][a-z\d-]{0,38}$/i.test(login)) return res.status(400).json({ error: 'login' });
  if (!process.env.GITHUB_TOKEN) return res.status(503).json({ error: 'off' });
  if (tooMany(req)) return res.status(429).json({ error: 'slow' });
  try {
    const data = await collect(process.env.GITHUB_TOKEN, login);
    res.setHeader('Cache-Control', `public, s-maxage=${DAY}, stale-while-revalidate=${DAY}`);
    res.status(200).json(data);
  } catch (error) {
    if (error.message === 'missing') return res.status(404).json({ error: 'missing' });
    console.error('public year failed:', error.message);
    res.status(502).json({ error: 'github' });
  }
}
