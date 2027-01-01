import { $, $$, animate } from '../lib/dom.js';
import { many } from '../lib/words.js';
import { put } from '../art/draw.js';
import { readYear } from '../data/engine.js';
import { state } from '../state.js';
import { go } from './travel.js';
import { askWhere, showThings } from './extra.js';

const hasPrivate = () => Object.values(state.data.repos).some((r) => r.private);
const canRead = () => state.demo || (state.signedIn && hasPrivate());
const SIGN_IN = () => (state.signedIn ? '/api/login?repos' : '/api/login');

const size = (year) => `${many(year.commits.length, 'commit')} across ${many(year.repos, 'repo')}`;

// he opens his coat when you add the private ones
function pick(includePrivate) {
  state.includePrivate = includePrivate;
  for (const b of $$('.pick')) b.setAttribute('aria-pressed', (b.dataset.repos === 'all') === includePrivate);
  put($('#coat'), includePrivate ? 'open' : 'van');
  $('#continue').textContent =
    !includePrivate || canRead()
      ? 'Use these repos'
      : state.signedIn
        ? 'Pick repos on GitHub'
        : 'Sign in with GitHub';
  animate(
    $('#coat'),
    [{ transform: 'scale(1.06,.9)' }, { transform: 'scale(.97,1.04)', offset: 0.5 }, { transform: 'none' }],
    320,
  );
}

export function ask() {
  $('#login').textContent = state.data.login;
  $('#public-size').textContent = size(readYear(state.data, false));
  $('#all-size').textContent = canRead()
    ? size(readYear(state.data, true))
    : 'You choose which ones on GitHub';
  pick(state.signedIn && hasPrivate());
  showThings();
  askWhere();
  // you already picked on GitHub, so there's nothing left to ask
  go(state.signedIn && hasPrivate() ? 'extra' : 'ask');
}

export function wireAsk() {
  for (const b of $$('.pick')) b.addEventListener('click', () => pick(b.dataset.repos === 'all'));
  $('#continue').addEventListener('click', (e) => {
    if (state.includePrivate && !canRead()) location.href = SIGN_IN();
    else {
      askWhere();
      go('extra', e);
    }
  });
}
