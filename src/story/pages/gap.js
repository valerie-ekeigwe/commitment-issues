import { $, animate, calm } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { day } from '../../lib/words.js';
import { ART } from '../../art/characters.js';
import { windowAt, windowHtml } from '../../art/window.js';

const RUN = 3400;

export function gap(year, tall) {
  const { days, from } = year.gap;
  if (days < 14) return null;
  return {
    key: 'gap',
    bg: '#F0BC9E',
    ink: '#14100F',
    html: `
      ${windowHtml(ART, tall)}
      <h2 class="gone">Then you vanished for <b>${days} days</b>.</h2>
      <p class="when" aria-hidden="true"></p>
      <input class="scrub" type="range" min="0" max="${days}" value="0" aria-label="Days you were gone">`,
    enter(el) {
      const bar = $('.scrub', el);
      const face = $('.peek', el);
      let shown = -1;
      let home = false;
      let yours = false;

      const wakeUp = () => {
        play('pop', 0.7, 0.8);
        const wobble = [0, -5, 4, -2, 0].map((a) => ({ transform: `rotate(${a}deg)` }));
        animate($('.hung', el), wobble, 380, 'linear');
        $('.ey', face).animate(
          [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.15)' }, { transform: 'none' }],
          240,
        );
      };

      const show = (t) => {
        const n = Math.round(t * days);
        const date = windowAt(el, from, days, t, tall);
        if (n === shown) return;
        shown = n;
        bar.value = n;
        $('.when', el).innerHTML = `${day(date)}<br>Day ${n}`;
        if (n % 7 === 0) play('click', 0.18, 0.8 + t * 0.6);
        if (home === (n === days)) return;
        home = !home;
        face.style.opacity = home ? 1 : 0;
        if (home) wakeUp();
      };

      show(0);
      let start;
      const run = (now) => {
        start ??= now + 350;
        if (yours || !el.isConnected) return;
        const t = Math.min(1, Math.max(0, (now - start) / (calm ? 1 : RUN)));
        show(t);
        if (t < 1) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
      bar.onpointerdown = () => (yours = true);
      bar.oninput = () => {
        yours = true;
        show(bar.value / days);
      };
    },
  };
}
