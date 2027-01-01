import { packPromise, unpackPromise } from '../src/data/promises.js';
import { makePromise } from './promise.js';
import { witness } from './witness.js';
import { callbackUrl, cancel, cookie, readCookie, redirect, seal } from './_session.js';

const DAY = 86400;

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

async function whoIs(token) {
  const reply = await fetch('https://api.github.com/user', {
    headers: { Authorization: `Bearer ${token}`, 'User-Agent': 'commitment-issues' },
  });
  const { login } = await reply.json();
  if (!login) throw new Error('GitHub gave no name');
  return login;
}

// makes the promise you signed in for, then shows it to you
async function keepWord({ ids, as }, login) {
  if (as.toLowerCase() !== login.toLowerCase()) return '/#not-you';
  try {
    return `/promise.html?new#${packPromise(await makePromise({ login, ids }))}`;
  } catch (error) {
    console.error('promise failed:', error.message);
    return '/#promise-failed';
  }
}

// signs someone in as a witness and sends them back to the promise
async function stepUp(packed, login) {
  let problem;
  try {
    problem = await witness(unpackPromise(packed), login);
  } catch (error) {
    console.error('witness failed:', error.message);
    problem = 'solana';
  }
  return `/promise.html?${problem || 'witnessed'}#${packed}`;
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
    const login = await whoIs(token);
    const me = cookie('ci_me', seal({ login, until: Date.now() + DAY * 1000 }), DAY);
    if (saved.promise || saved.witness) await cancel(token);
    if (saved.promise) return redirect(res, await keepWord(saved.promise, login), [clear, me]);
    if (saved.witness) return redirect(res, await stepUp(saved.witness, login), [clear, me]);
    redirect(res, '/#mine', [clear, me, cookie('ci_session', seal({ token, until: Date.now() + 6e5 }), 600)]);
  } catch (error) {
    console.error('sign-in failed:', error.message);
    failed();
  }
}
