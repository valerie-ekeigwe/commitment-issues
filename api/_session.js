import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';

// one secret on the server, a different key made from it for each job
export function keyFor(job) {
  if (!process.env.GITHUB_CLIENT_SECRET) throw new Error('GITHUB_CLIENT_SECRET is missing');
  return Buffer.from(hkdfSync('sha256', process.env.GITHUB_CLIENT_SECRET, '', job, 32));
}

export function siteUrl() {
  const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL: live } = process.env;
  return SITE_URL || (live ? `https://${live}` : 'http://localhost:3000');
}

export function seal(value) {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', keyFor('cookie'), iv);
  const body = Buffer.concat([c.update(JSON.stringify(value), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64url');
}

export function open(sealed) {
  try {
    const raw = Buffer.from(sealed, 'base64url');
    const d = createDecipheriv('aes-256-gcm', keyFor('cookie'), raw.subarray(0, 12), { authTagLength: 16 });
    d.setAuthTag(raw.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString('utf8'));
  } catch {
    return null;
  }
}

export const cookie = (name, value, seconds) =>
  `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${seconds}`;

export function readCookie(req, name) {
  const found = (req.headers.cookie || '').split('; ').find((c) => c.startsWith(name + '='));
  return found ? open(found.slice(name.length + 1)) : null;
}

export const callbackUrl = () => `${siteUrl()}/api/callback`;

export function redirect(res, to, cookies = []) {
  res.setHeader('Set-Cookie', cookies);
  res.setHeader('Cache-Control', 'no-store');
  res.writeHead(302, { Location: to });
  res.end();
}

// cancels someone's GitHub token once we're done with it, so it's no use to anyone
export async function cancel(token) {
  const { GITHUB_CLIENT_ID: id, GITHUB_CLIENT_SECRET: secret } = process.env;
  try {
    const res = await fetch(`https://api.github.com/applications/${id}/token`, {
      method: 'DELETE',
      headers: {
        Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'commitment-issues',
      },
      body: JSON.stringify({ access_token: token }),
    });
    if (!res.ok) console.error('token not cancelled:', res.status);
  } catch (error) {
    console.error('token not cancelled:', error.message);
  }
}

export function whoIsSignedIn(req) {
  const me = readCookie(req, 'ci_me');
  return me && me.until > Date.now() ? me.login : null;
}

export const fromOurSite = (req) =>
  req.headers.origin === `https://${req.headers.host}` || req.headers.origin === siteUrl();
