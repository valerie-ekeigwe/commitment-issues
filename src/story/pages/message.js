import { $, animate, wait } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { clock, day, esc } from '../../lib/words.js';
import { fit } from '../../art/draw.js';
import { ART } from '../../art/characters.js';

const COLORS = ['#FFE9E2', '#FF9DBB', '#F4502F', '#FFC24A', '#5CC7A3'];
const EYES = `<svg data-fit aria-hidden="true" class="eyes"><g><g stroke="#14100F" stroke-width="6">${ART.eyes}</g></g></svg>`;

// if it has a double o, he moves in
const withEyes = (text) => esc(text).replace('oo', EYES);

export function message(year) {
  const [favourite, count] = year.message || [];
  const repeated = count > 1;
  const last = year.commits.findLast((c) => c.message);
  if (!last) return null;
  const text = repeated ? favourite : last.message;
  const uses = year.commits.filter((c) => c.message === text).slice(0, 30);
  const alsoLast = year.commits.at(-1).message === text ? ' It was also your last commit of the year.' : '';
  const when = (c) => `${day(c.at)}, ${clock(c.at)}`;
  return {
    key: 'message',
    bg: '#0D0A0C',
    ink: '#FFE9E2',
    html: `<h2>${repeated ? 'You kept writing the same thing' : 'Your last commit of the year'}</h2><div class="said"></div>`,
    async enter(el) {
      const said = $('.said', el);
      if (repeated)
        for (const [i, c] of uses.entries()) {
          if (!el.isConnected) return;
          said.innerHTML = `<p class="quote" style="color:${COLORS[i % COLORS.length]}">${esc(text)}</p><p>${when(c)}</p>`;
          play('click', 0.7, 0.7 + i * 0.05);
          await wait(i < 2 ? 420 : Math.max(95, 300 - i * 24));
        }
      if (!el.isConnected) return;
      said.innerHTML = `<p class="quote final" aria-label="${esc(text)}">${withEyes(text)}</p><p>${repeated ? `You used this message ${count} times.${alsoLast}` : when(last)}</p>`;
      fit(said);
      play('c2', 0.5);
      animate(said.firstChild, [{ transform: 'scale(1.15)' }, { transform: 'none' }], 240);
    },
  };
}
