import { $, $$, SPRING, animate, slideIn, wait } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { esc } from '../../lib/words.js';
import { theEx } from '../../data/love.js';

const REPLIES = [
  ["I've been busy", (ex) => (ex.rival ? `busy with ${ex.rival}` : 'for a whole year?')],
  ['I miss you', () => 'then commit'],
];

export function ex(year) {
  const them = theEx(year);
  if (!them) return null;
  const texts = ['hey', `it's been ${them.days} days`];
  if (them.rival) texts.push(`i saw you with ${them.rival}`);
  return {
    key: 'ex',
    bg: '#2A1534',
    ink: '#FFE9E2',
    html: `
      <h2>You got a text.</h2>
      <div class="phone">
        <p class="from">${esc(them.name)}</p>
        <div class="texts" aria-live="polite"></div>
        <div class="replies">${REPLIES.map(([text], i) => `<button type="button" data-i="${i}">${text}</button>`).join('')}</div>
      </div>`,
    async enter(el) {
      const box = $('.texts', el);
      const replies = $('.replies', el);
      const say = (text, mine) => {
        const p = document.createElement('p');
        p.className = mine ? 'mine' : '';
        p.textContent = text;
        box.append(p);
        animate(
          p,
          [
            { transform: 'scale(.6)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          220,
          SPRING,
        );
        play('pop', 0.6, mine ? 1.3 : 0.9);
      };

      replies.style.visibility = 'hidden';
      for (const text of texts) {
        await wait(750);
        if (!el.isConnected) return;
        say(text);
        animate(
          $('.phone', el),
          [0, -5, 5, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
          220,
          'linear',
        );
      }
      await wait(600);
      replies.style.visibility = '';
      $$('button', replies).forEach((b, i) => {
        animate(b, slideIn(0, 20), 240, 'ease-out', i * 80);
        b.onclick = async () => {
          const [text, answer] = REPLIES[b.dataset.i];
          replies.style.visibility = 'hidden';
          say(text, true);
          await wait(1100);
          if (el.isConnected) say(answer(them));
        };
      });
    },
  };
}
