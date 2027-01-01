import { callbackUrl, cookie, readCookie, redirect, seal } from './_session.js';

async function trade(code, verifier) {
  const reply = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      ...(verifier && { redirect_uri: callbackUrl(), code_verifier: verifier }),
    }),
  });
  return (await reply.json()).access_token;
}

export default async function callback(req, res) {
  const { code, state } = Object.fromEntries(new URL(req.url, 'http://x').searchParams);
  const saved = readCookie(req, 'ci_login');
  const clear = cookie('ci_login', '', 0);
  const failed = () => redirect(res, '/#signin-failed', [clear]);
  if (!code || !saved || saved.state !== state) return failed();
  try {
    const token = await trade(code, saved.verifier);
    if (!token) return failed();
    redirect(res, '/#mine', [clear, cookie('ci_session', seal({ token, until: Date.now() + 6e5 }), 600)]);
  } catch (error) {
    console.error('sign-in failed:', error.message);
    failed();
  }
}
