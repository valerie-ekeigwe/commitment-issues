import { callbackUrl, cookie, readCookie, redirect, seal } from './_session.js';

export default async function callback(req, res) {
  const { code, state } = Object.fromEntries(new URL(req.url, process.env.SITE_URL).searchParams);
  const saved = readCookie(req, 'ci_login');
  const clear = cookie('ci_login', '', 0);
  if (!code || !saved || saved.state !== state) return redirect(res, '/#signin-failed', [clear]);

  const reply = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: callbackUrl(),
      code_verifier: saved.verifier,
    }),
  });
  const { access_token: token } = await reply.json();
  if (!token) return redirect(res, '/#signin-failed', [clear]);

  const installs = await fetch('https://api.github.com/user/installations?per_page=1', {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
  }).then((r) => r.json());
  const session = cookie('ci_session', seal({ token, until: Date.now() + 6e5 }), 600);
  redirect(res, installs.total_count ? '/#mine' : '/#pick-repos', [clear, session]);
}
