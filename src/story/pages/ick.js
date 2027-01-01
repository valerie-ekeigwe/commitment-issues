import { $$, animate } from '../../lib/dom.js';
import { scatter, times } from '../../lib/words.js';
import { figure } from '../../art/draw.js';
import { ick as findIck } from '../../data/dating.js';

const MOST = 40;

export function ick(year) {
  const found = findIck(year);
  if (!found) return null;
  const word = (i) =>
    `<i style="left:${scatter(i) * 88}%;top:${scatter(i + 50) * 92}%;font-size:calc(var(--u)*${2.4 + scatter(i + 9) * 4});--tilt:${(scatter(i + 3) - 0.5) * 50}deg">${found.word}</i>`;
  return {
    key: 'ick',
    bg: '#B9CC3C',
    ink: '#14100F',
    html: `
      <div class="words" aria-hidden="true">${times(Math.min(MOST, found.count), word)}</div>
      <div class="side">
        <h2>You gave me the ick.</h2>
        <p class="sub">You said "${found.word}" in ${found.count.toLocaleString('en-CA')} commits.</p>
      </div>
      <div class="fig">${figure('front')}</div>`,
    enter(el) {
      $$('.words i', el).forEach((w, i) =>
        animate(
          w,
          [
            { transform: 'translateX(-110vw)' },
            { transform: `rotate(${w.style.getPropertyValue('--tilt')})` },
          ],
          420,
          'ease-out',
          i * 45,
        ),
      );
      animate(
        el.querySelector('.fig'),
        [
          { transform: 'none' },
          { transform: 'rotate(9deg) translateX(6%)', offset: 0.5 },
          { transform: 'rotate(5deg)' },
        ],
        600,
        'ease-out',
        500,
      );
    },
  };
}
