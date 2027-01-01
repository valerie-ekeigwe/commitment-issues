import { $, $$, animate } from '../lib/dom.js';
import { play } from '../lib/sound.js';
import { many } from '../lib/words.js';
import { put } from '../art/draw.js';
import { readYear } from '../data/engine.js';
import { state } from '../state.js';
import { go } from './travel.js';
import { showThings } from './extra.js';

const size = (year) => `${many(year.commits.length, 'commit')} across ${many(year.repos, 'repo')}`;

// he opens his coat when you add the private ones
function pick(includePrivate) {
  state.includePrivate = includePrivate;
  for (const b of $$('.pick')) b.setAttribute('aria-pressed', (b.dataset.repos === 'all') === includePrivate);
  put($('#coat'), includePrivate ? 'open' : 'van');
  $('#continue').textContent = includePrivate && !state.signedIn ? 'Continue with GitHub' : 'Use these repos';
  play(includePrivate ? 'whoosh' : 'thud', 0.5, 1.2);
  animate(
    $('#coat'),
    [{ transform: 'scale(1.06,.9)' }, { transform: 'scale(.97,1.04)', offset: 0.5 }, { transform: 'none' }],
    320,
  );
}

export function ask() {
  const known = state.demo || state.signedIn;
  $('#login').textContent = state.data.login;
  $('#public-size').textContent = size(readYear(state.data, false));
  $('#all-size').textContent = known ? size(readYear(state.data, true)) : 'You choose which ones on GitHub';
  pick(state.signedIn);
  showThings();
  go('ask');
}

export function wireAsk() {
  for (const b of $$('.pick')) b.addEventListener('click', () => pick(b.dataset.repos === 'all'));
  $('#continue').addEventListener('click', (e) => {
    const needsSignIn = state.includePrivate && !state.demo && !state.signedIn;
    if (needsSignIn) location.href = '/api/login';
    else go('extra', e);
  });
}
