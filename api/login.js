import { createHash, randomBytes } from 'node:crypto';
import { callbackUrl, cookie, redirect, seal } from './_session.js';

export default function login(req, res) {
  const state = randomBytes(24).toString('base64url');
  const verifier = randomBytes(32).toString('base64url');
  const url = new URL('https://github.com/login/oauth/authorize');
  url.search = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID,
    redirect_uri: callbackUrl(),
    state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
  });
  redirect(res, url.toString(), [cookie('ci_login', seal({ state, verifier }), 600)]);
}
