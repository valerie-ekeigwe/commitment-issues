import { $, animate } from '../../lib/dom.js';
import { day, esc, many } from '../../lib/words.js';
import { figure } from '../../art/draw.js';
import { bombshell as findBombshell } from '../../data/dating.js';

export function bombshell(year) {
  const b = findBombshell(year);
  if (!b) return null;
  // short names get to be huge
  const fit = (name) => `--letters:${Math.max(4, name.length)}`;
  return {
    key: 'bombshell',
    bg: '#7A3FC4',
    ink: '#FFE9E2',
    html: `
      <h2>On ${day(b.met)} a bombshell walked in.</h2>
      <p class="new" style="${fit(b.fresh)}">${esc(b.fresh)}</p>
      <p class="old" style="${fit(b.old)}">${esc(b.old)}</p>
      <p class="sub">You'd been with ${esc(b.old)} for ${many(b.days, 'day')}. You never went back.</p>
      <div class="fig wide-only">${figure('shh')}</div>`,
    enter(el) {
      // the new one comes in fast and knocks the old one over
      animate(
        $('.new', el),
        [
          { transform: 'translateX(110vw) skewX(-14deg)' },
          { transform: 'translateX(-3%) skewX(6deg)', offset: 0.75 },
          { transform: 'none' },
        ],
        560,
        'ease-in',
        700,
      );
      animate(
        $('.old', el),
        [
          { transform: 'translateY(-130%)' },
          { transform: 'translateY(-130%)', offset: 0.5 },
          { transform: 'translateY(-60%) rotate(-16deg)', offset: 0.75 },
          { transform: 'rotate(-7deg)' },
        ],
        1250,
        'ease-in',
        150,
      );
      animate($('.sub', el), [{ opacity: 0 }, { opacity: 1 }], 300, 'ease-out', 1500);
    },
  };
}
