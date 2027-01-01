import { createHash, randomBytes } from 'node:crypto';
import { callbackUrl, cookie, redirect, seal } from './_session.js';

const APP = process.env.GITHUB_APP || 'commitment-issues-2026';

// plain sign-in, or ?repos=1 to sign in and pick private repos on the same GitHub page
export default function login(req, res) {
  const { GITHUB_CLIENT_ID: id, GITHUB_CLIENT_SECRET: secret } = process.env;
  if (!id || !secret) return redirect(res, '/#signin-off');

  const state = randomBytes(24).toString('base64url');
  const picking = new URL(req.url, 'http://x').searchParams.has('repos');
  if (picking) {
    const url = `https://github.com/apps/${APP}/installations/new?state=${state}`;
    return redirect(res, url, [cookie('ci_login', seal({ state }), 600)]);
  }

  const verifier = randomBytes(32).toString('base64url');
  const url = new URL('https://github.com/login/oauth/authorize');
  url.search = new URLSearchParams({
    client_id: id,
    redirect_uri: callbackUrl(),
    state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
  });
  redirect(res, url.toString(), [cookie('ci_login', seal({ state, verifier }), 600)]);
}
