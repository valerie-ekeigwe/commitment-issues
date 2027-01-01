import { $, animate } from '../../lib/dom.js';
import { esc, many, short } from '../../lib/words.js';
import { figure } from '../../art/draw.js';
import { parents as findParents } from '../../data/dating.js';

export function parents(year) {
  const p = findParents(year);
  if (!p) return null;
  return {
    key: 'parents',
    bg: '#FFB38A',
    ink: '#14100F',
    html: `
      <div class="side">
        <h2>You met the parents.</h2>
        <p class="sub">You made ${many(p.count, 'commit')} to ${esc(p.name)}, and it belongs to ${esc(p.family)}.</p>
      </div>
      <div class="porch">
        <div class="door"><b>${esc(short(p.family, 14))}</b></div>
        <div class="fig">${figure('front')}</div>
        <div class="mat">${esc(short(p.name, 18))}</div>
      </div>`,
    enter(el) {
      animate(
        $('.fig', el),
        [
          { transform: 'translateX(70vw)' },
          { transform: 'translateX(-4%)', offset: 0.8 },
          { transform: 'none' },
        ],
        620,
        'ease-out',
        250,
      );
      // three knocks
      animate(
        $('.door', el),
        [0, 1.5, 0, 1.5, 0, 1.5, 0].map((x) => ({ transform: `translateX(${x}%)` })),
        620,
        'linear',
        1050,
      );
    },
  };
}
