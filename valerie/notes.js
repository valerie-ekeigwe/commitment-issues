import { $$, SPRING, animate, slideIn } from '../src/lib/dom.js';
import { play } from '../src/lib/sound.js';

// his list. every drawer ticks off a few more
const SIGNS = [
  ['Leaves when it gets serious', 'ASHA, after a week'],
  ['Always has somebody new', 'Eight open, none finished'],
  ['Goes quiet for months', '159 days'],
  ['Keeps everyone at a distance', '351 minutes, tops'],
  ['Comes back when it feels safe', '2 Much, in October'],
  ['Says they were busy', 'Three jobs and a club'],
];

const TICK = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 22 L16 33 L36 5" fill="none" stroke="#D9341A" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export const notes = (had, now, title, says) => ({
  key: 'notes',
  bg: '#FFC24A',
  ink: '#14100F',
  html: `
    <h2>${title}</h2>
    <ul class="signs">${SIGNS.map(
      ([sign, proof], i) =>
        `<li class="${i < now ? 'got' : ''}"><i>${i < now ? TICK : ''}</i><b>${sign}</b><span>${i < now ? proof : ''}</span></li>`,
    ).join('')}</ul>
    <p class="sub back">${says}</p>`,
  enter(el) {
    const fresh = $$('.signs li', el).slice(had, now);
    fresh.forEach((li, i) => {
      const at = 400 + i * 420;
      animate(
        $$('svg', li)[0],
        [{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'none' }],
        300,
        SPRING,
        at,
      );
      animate(li.lastElementChild, slideIn(30, 0), 260, 'ease-out', at + 80);
      setTimeout(() => li.isConnected && play('button', 0.4), at);
    });
    animate($$('.back', el)[0], [{ opacity: 0 }, { opacity: 1 }], 260, 'ease-out', 600 + fresh.length * 420);
  },
});
