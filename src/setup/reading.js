import { $, animate, isTall, wait } from '../lib/dom.js';
import { play } from '../lib/sound.js';
import { esc, many, number } from '../lib/words.js';
import { put } from '../art/draw.js';
import { readYear } from '../data/engine.js';
import { kept, state } from '../state.js';
import { startStory } from '../story/player.js';
import { go } from './travel.js';

const MOST_REPOS = 24;

function repoTotals(year) {
  const repos = new Map();
  for (const c of year.commits) {
    const r = repos.get(c.repo) || { name: c.repo.split('/').pop(), commits: 0, added: 0, deleted: 0 };
    r.commits++;
    r.added += c.added;
    r.deleted += c.deleted;
    repos.set(c.repo, r);
  }
  return [...repos.values()].slice(-MOST_REPOS);
}

function write(name, rest) {
  const log = $('#log');
  log.insertAdjacentHTML('beforeend', `<p><b>${esc(name)}</b>${rest}</p>`);
  if (log.children.length > (isTall() ? 9 : 12)) log.firstChild.remove();
}

export async function readOutLoud(e) {
  const year = (state.year = readYear(state.data, state.includePrivate));
  const repos = repoTotals(year);
  await go('read', e);
  $('#log').innerHTML = '';
  put($('#sneak'), 'shh');
  animate($('#sneak'), [{ translate: '0 100%' }, { translate: '0 0' }], 450);

  let seen = 0;
  for (const r of repos) {
    write(
      r.name,
      year.added
        ? `<i>+${number(r.added)}</i><u>-${number(r.deleted)}</u>`
        : `<i>${many(r.commits, 'commit')}</i>`,
    );
    play('click', 0.6, 0.8 + Math.min(0.6, seen / 200));
    seen += r.commits;
    $('#progress').textContent = seen;
    await wait(repos.length > 12 ? 140 : 230);
  }
  $('#progress').textContent = year.commits.length;
  if (year.robots) {
    write('robot', `<span>${many(year.robots, 'commit')} by a bot, so I skipped them</span>`);
    await wait(500);
  }
  for (const t of kept()) {
    write(t.name, "<span>isn't on GitHub</span>");
    play('pop', 0.4);
    await wait(190);
  }
  await wait(600);
  await go('issue');
  startStory();
}
