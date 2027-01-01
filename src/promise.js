import { $, animate, popUp } from './lib/dom.js';
import { esc } from './lib/words.js';
import { put } from './art/draw.js';
import { copyButton } from './lib/copy.js';
import { findWitnesses, readMemo } from './data/chain.js';
import { readYear } from './data/engine.js';
import { newestCommits } from './data/github.js';
import { PROMISES, YEAR, checkPromise, fingerprint, unpackPromise } from './data/promises.js';

const MARK = { true: 'Going well', false: 'Broken', null: 'Ask yourself' };

const showGoals = (results) => {
  $('#goals').innerHTML = results
    .map(
      ({ goal, kept, note }) =>
        `<li class="${kept === false ? 'broken' : ''}"><b>${goal}</b><span>${note || ''}</span><em>${kept === undefined ? '' : MARK[kept]}</em></li>`,
    )
    .join('');
};

const arrived = location.search.slice(1);
const fresh = arrived === 'new';
const packed = location.hash.slice(1);

const WHY = {
  yourself: "You can't witness your own promise. Send the link to a friend.",
  full: 'This promise already has three witnesses.',
  slow: 'Too many at once. Try again in ten minutes.',
  'no-promise': "I can't find this promise on Solana, so there's nothing to witness.",
  solana: "Solana didn't answer, so you're not a witness yet. Try again.",
};
const longDate = (ms) => new Date(ms).toLocaleString('en-CA', { dateStyle: 'long', timeStyle: 'short' });

// is the fingerprint on Solana the same as the one this link makes?
async function prove(promise) {
  try {
    const memo = await readMemo(promise.signature);
    if (!memo)
      return "I can't find this promise on Solana any more. It was saved on the test network, which gets wiped sometimes.";
    if (!memo.memos.includes(await fingerprint(promise)))
      return "Someone changed this link. It doesn't match the promise that was saved.";
    return `Saved on Solana on ${longDate(memo.when)} and nobody has changed it since.`;
  } catch {
    return "I couldn't check the date just now.";
  }
}

async function showWitnesses(promise) {
  const { address } = await fetch('/api/promise').then((r) => r.json());
  const list = await findWitnesses(promise, address);
  $('#witnesses').innerHTML = list
    .map((w) => `<li><b>${esc(w.login)}</b><span>Witness, ${longDate(w.when)}</span></li>`)
    .join('');
  return list.length;
}

async function becomeWitness(button) {
  button.disabled = true;
  $('#sign').textContent = 'Signing.';
  const res = await fetch('/api/witness', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ promise: packed }),
  }).catch(() => null);
  const { error } = (await res?.json().catch(() => null)) || {};
  if (error === 'signin') {
    location.href = `/api/login?witness=${packed}`;
    return;
  }
  button.disabled = false;
  $('#sign').textContent = res?.ok ? "You're a witness now. Don't let them off." : WHY[error] || WHY.solana;
  if (!res?.ok) return;
  button.remove();
  showWitnesses(unpackPromise(packed)).catch(() => {});
}

// the person who made it gets told to share it. everyone else gets asked to sign
function offer() {
  if (fresh) $('#sign').textContent = 'Send the link to a friend and they can sign as your witness.';
  else if (arrived === 'witnessed') $('#sign').textContent = "You're a witness now. Don't let them off.";
  else {
    $('#sign').textContent = WHY[arrived] || '';
    const button = Object.assign(document.createElement('button'), {
      type: 'button',
      className: 'act',
      textContent: 'Be the witness',
    });
    button.onclick = () => becomeWitness(button);
    $('#promise .act').before(button);
  }
}

async function check(promise) {
  try {
    const year = readYear(await newestCommits(promise.login, YEAR), false);
    const results = checkPromise(promise, year);
    showGoals(results);
    const broken = results.filter((r) => r.kept === false).length;
    if (!fresh) $('#title').textContent = broken ? 'We need to talk.' : 'So far so good.';
  } catch {
    $('#title').textContent = "GitHub didn't answer. Try again in a minute.";
  }
}

async function start() {
  put($('#him'), 'front');
  animate($('#him'), popUp, 600);
  const promise = unpackPromise(packed);
  if (!promise) {
    $('#title').textContent = "There's no promise here.";
    $('#proof').textContent = 'Part of the link is missing. Copy the whole thing and try again.';
    return;
  }
  $('#title').innerHTML = fresh ? "It's official." : `Let's see how ${esc(promise.login)} is doing.`;
  $('#whose').textContent = `${promise.login} promised to`;
  $('.words .line').before(copyButton(location.origin + location.pathname + location.hash));
  showGoals(promise.ids.map((id) => ({ goal: PROMISES[id].goal })));
  prove(promise).then((text) => ($('#proof').textContent = text));
  check(promise);
  offer();
  showWitnesses(promise).catch(() => {});
}

document.fonts.ready.then(start);
