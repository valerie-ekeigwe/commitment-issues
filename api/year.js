import { collect } from './_github.js';
import { cancel, cookie, readCookie } from './_session.js';

// your own year, private repos included. nobody can ask for anyone else's here
export default async function year(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const session = readCookie(req, 'ci_session');
  if (!session || session.until < Date.now()) return res.status(401).json({ error: 'signin' });
  try {
    const data = await collect(session.token);
    await cancel(session.token);
    res.setHeader('Set-Cookie', cookie('ci_session', '', 0));
    res.status(200).json(data);
  } catch (error) {
    console.error('year failed:', error.message);
    res.status(502).json({ error: 'github' });
  }
}
