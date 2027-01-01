import { $$, animate, later } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { esc } from '../../lib/words.js';
import { thing } from '../../art/draw.js';
import { STAGES, kept } from '../../state.js';

const DROP = [
  { transform: 'translateY(-90vh) rotate(12deg)' },
  { transform: 'scale(1.06,.88)', offset: 0.75 },
  { transform: 'none' },
];

export function bench() {
  const things = kept();
  if (!things.length) return null;
  const item = (t) => `<div>${thing(t.art)}<b>${esc(t.name)}</b><span>${STAGES[t.stage]}</span></div>`;
  return {
    key: 'bench',
    bg: '#12946B',
    ink: '#FFE9E2',
    html: `
      <h2>${things.length === 1 ? "This one isn't" : `These ${things.length} aren't`} on GitHub at all.</h2>
      <div class="table"></div>
      <div class="bench">${things.map(item).join('')}</div>`,
    enter(el) {
      $$('.bench div', el).forEach((d, i) => {
        animate(d, DROP, 460, 'ease-in', 150 + i * 130);
        later(() => play('thud', 0.5, 0.9 + i * 0.06), 500 + i * 130);
      });
    },
  };
}
