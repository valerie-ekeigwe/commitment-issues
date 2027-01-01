import { $$, animate, later, slideIn } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { esc, many, number } from '../../lib/words.js';
import { openDetail } from '../project.js';

const MOST = 10;

export function projects(year) {
  const shown = year.projects.slice(0, MOST);
  const row = (p, i) => `
    <button type="button" data-i="${i}" data-name="${esc(p.name)}">
      <b>${esc(p.name)}</b>
      <em>${p.added ? '+' + number(p.added) : many(p.commits.length, 'commit')}</em>
      <span>${esc(p.about) || Object.keys(p.langs)[0] || 'You never wrote a description'}</span>
    </button>`;
  return {
    key: 'projects',
    bg: '#FFB38A',
    ink: '#14100F',
    html: `
      <h2>You worked on ${many(year.projects.length, 'project')}.${year.projects.length > MOST ? ' These are the biggest.' : ''}</h2>
      <div class="list">${shown.map(row).join('')}</div>`,
    enter(el) {
      $$('.list button', el).forEach((b, i) => {
        animate(b, slideIn(-50, 0), 260, 'ease-out', 120 + i * 55);
        b.onclick = () => openDetail(shown[b.dataset.i], b);
      });
      later(() => play('thud', 0.3), 200);
    },
  };
}
