import { createHash, randomBytes } from 'node:crypto';
import { unpackPromise, validIds } from '../src/data/promises.js';
import { callbackUrl, cookie, redirect, seal, siteUrl } from './_session.js';

const APP = process.env.GITHUB_APP || 'commitment-issues-2026';

// plain sign-in, or ?repos to sign in and pick private repos on the same GitHub page
export default function login(req, res) {
  const { GITHUB_CLIENT_ID: id, GITHUB_CLIENT_SECRET: secret } = process.env;
  if (!id || !secret) return redirect(res, '/#signin-off');

  // GitHub always sends people back to the main address, so start from there too
  const home = new URL(siteUrl());
  if (req.headers.host && req.headers.host !== home.host) return redirect(res, new URL(req.url, home).href);

  const state = randomBytes(24).toString('base64url');
  const params = new URL(req.url, 'http://x').searchParams;
  if (params.has('repos')) {
    const url = `https://github.com/apps/${APP}/installations/new?state=${state}`;
    return redirect(res, url, [cookie('ci_login', seal({ state }), 600)]);
  }

  // signing in to make a promise or witness one. only our own page can start this, so a link can't make one for you
  const ids = params.get('promise')?.split(',');
  const ours = req.headers['sec-fetch-site'] === 'same-origin';
  const promise = ours && validIds(ids) ? { ids, as: params.get('as') || '' } : undefined;
  const packed = params.get('witness');
  const witness = ours && packed && unpackPromise(packed) ? packed : undefined;

  const verifier = randomBytes(32).toString('base64url');
  const url = new URL('https://github.com/login/oauth/authorize');
  url.search = new URLSearchParams({
    client_id: id,
    redirect_uri: callbackUrl(),
    state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
  });
  redirect(res, url.toString(), [cookie('ci_login', seal({ state, verifier, promise, witness }), 600)]);
}
