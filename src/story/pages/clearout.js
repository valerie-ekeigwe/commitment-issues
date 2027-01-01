import { $, $$, calm, countUp, later } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { day, esc, number, scatter, times } from '../../lib/words.js';

const COLORS = ['#F4502F', '#3A52EE', '#14100F', '#12946B'];

export function clearout(year, tall) {
  const worst = year.clearout;
  if (!worst || worst.deleted < 50) return null;
  const lines = times(
    26,
    (i) => `<i style="width:${30 + scatter(i) * 55}%;background:${COLORS[i % 4]}"></i>`,
  );
  const strips = times(34, (i) => `<i style="left:${3 + scatter(i) * 92}%"></i>`);
  return {
    key: 'clearout',
    bg: '#F08A2A',
    ink: '#14100F',
    html: `
      <div class="machine">
        <div class="mouth"><div class="paper">${lines}</div></div>
        <div class="slot"></div>
        <div class="strips">${strips}</div>
      </div>
      <div class="tell">
        <h2>On ${day(worst.day)} you deleted</h2>
        <p class="num" data-count="${worst.deleted}">${number(worst.deleted)}</p>
        <h2>lines.</h2>
        <p>Most of them were in ${esc(worst.name)}.</p>
      </div>`,
    enter(el) {
      countUp(el);
      play('whoosh', 0.5, 1.4);
      const feed = { duration: calm ? 1 : 1700, fill: 'both', easing: 'linear' };
      $('.paper', el).animate([{ transform: 'none' }, { transform: 'translateY(104%)' }], feed);
      $$('.strips i', el).forEach((strip, i) => {
        const end = `translateY(calc(var(--u)*${tall ? 13 : 17})) rotate(${(scatter(i + 5) - 0.5) * 150}deg)`;
        strip.animate(
          [
            { opacity: 1, transform: 'none' },
            { opacity: 1, transform: end },
          ],
          {
            duration: calm ? 1 : 420 + scatter(i) * 300,
            delay: calm ? 0 : scatter(i + 9) * 1300,
            fill: 'both',
            easing: 'ease-in',
          },
        );
      });
      for (let i = 0; i < 9; i++) later(() => play('click', 0.35, 0.5 + i * 0.03), i * 170);
    },
  };
}
