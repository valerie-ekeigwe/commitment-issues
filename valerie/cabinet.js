import { $, $$, animate, popUp, slideIn } from '../src/lib/dom.js';
import { goTo } from '../src/story/player.js';
import { file } from './changes.js';
import { therapist } from './props.js';

const DRAWERS = [
  ['github', 'GitHub', '#12946B', '#FFE9E2', 'calendar'],
  ['music', 'Music', '#F4502F', '#14100F', 'tape'],
  ['movies', 'Movies', '#7A3FC4', '#FFE9E2', 'night'],
  ['linkedin', 'LinkedIn', '#3A52EE', '#FFE9E2', 'credits'],
];

const box = `<div class="cabinet">${DRAWERS.map(
  ([id, name, color, ink]) =>
    `<button type="button" class="drawer" data-drawer="${id}" style="background:${color};color:${ink}">${name}<i></i></button>`,
).join('')}</div>`;

const wire = (el) => {
  for (const [id, , , , first] of DRAWERS) $(`[data-drawer="${id}"]`, el).onclick = () => goTo(first);
};

const room = (words) =>
  `<i class="ground"></i><div class="words">${words}</div>${box}<div class="fig">${therapist}</div>`;

export const cabinet = {
  key: 'cabinet',
  bg: '#FF9DBB',
  ink: '#14100F',
  html: room(`<h2>I kept a file on you.</h2><p class="sub">Four, actually. Open the top one.</p>`),
  enter(el) {
    wire(el);
    animate($('.cabinet', el), slideIn(0, 300), 420);
    $$('.drawer', el).forEach((d, i) =>
      animate(
        d,
        [{ transform: 'none' }, { transform: 'scale(1.07)' }, { transform: 'none' }],
        300,
        'ease-out',
        500 + i * 110,
      ),
    );
    animate($('.fig', el), popUp, 520, 'ease-out', 250);
  },
};

export const sorry = {
  key: 'sorry',
  bg: '#FFB38A',
  ink: '#14100F',
  via: { jobs: file },
  html: room(
    `<h2>Okay. I owe you an apology.</h2><p class="sub back">You were busy. It doesn't get you out of this.</p>`,
  ),
  enter(el) {
    wire(el);
    animate($('.back', el), [{ opacity: 0 }, { opacity: 1 }], 260, 'ease-out', 1300);
  },
};

export const again = {
  key: 'again',
  bg: '#FF9DBB',
  ink: '#14100F',
  html: room(
    `<h2>Open any one you like.</h2><p class="sub">Or close them all and go see about yours.</p><a class="act" href="/">Get your commitment issues</a>`,
  ),
  enter: wire,
};
