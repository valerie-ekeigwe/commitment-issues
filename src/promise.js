import { $, animate, popUp } from './lib/dom.js';
import { esc } from './lib/words.js';
import { put } from './art/draw.js';
import { explorer, readMemo } from './data/chain.js';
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

const longDate = (ms) => new Date(ms).toLocaleString('en-CA', { dateStyle: 'long', timeStyle: 'short' });

// is the fingerprint on Solana the same as the one this link makes?
async function prove(promise) {
  const link = `<a href="${explorer(promise.signature)}" target="_blank" rel="noopener">See it on Solana</a>`;
  try {
    const memo = await readMemo(promise.signature);
    if (!memo)
      return `Solana has no record of this promise. It was saved on the test network, which gets wiped sometimes.`;
    if (!memo.memos.includes(await fingerprint(promise)))
      return `Someone changed this link. It doesn't match the promise saved on Solana. ${link}.`;
    return `This was saved on ${longDate(memo.when)} and nobody has changed it. ${link}.`;
  } catch {
    return `I couldn't reach Solana just now. ${link}.`;
  }
}

async function check(promise) {
  try {
    const year = readYear(await newestCommits(promise.login, YEAR), false);
    const results = checkPromise(promise, year);
    showGoals(results);
    const broken = results.filter((r) => r.kept === false).length;
    $('#title').textContent = broken ? 'We need to talk.' : `You're doing well.`;
  } catch {
    $('#title').textContent = "GitHub didn't answer. Try again in a minute.";
  }
}

async function start() {
  put($('#him'), 'front');
  animate($('#him'), popUp, 600);
  const promise = unpackPromise(location.hash.slice(1));
  if (!promise) {
    $('#title').textContent = "There's no promise here.";
    $('#proof').textContent = 'Part of the link is missing. Copy the whole thing and try again.';
    return;
  }
  $('#title').innerHTML = `Let's see how ${esc(promise.login)} is doing.`;
  showGoals(promise.ids.map((id) => ({ goal: PROMISES[id].goal })));
  prove(promise).then((text) => ($('#proof').innerHTML = text));
  check(promise);
}

document.fonts.ready.then(start);
