import { $, animate, popUp } from '../src/lib/dom.js';
import { cut, pull, reel } from './changes.js';
import { therapist } from './props.js';

const ROLES = [
  ['Administrative Assistant', 'Nursing office'],
  ['Programs Assistant', 'Student Engagement'],
  ['Software Engineer', 'Capsrow'],
  ['President', 'Blueprint'],
];
const roll = `<ul class="roll">${ROLES.map(([role, where]) => `<li><span>${role}</span><b data-c="#FFE9E2">${where}</b></li>`).join('')}</ul>`;

export const credits = {
  key: 'credits',
  bg: '#0D0A0C',
  ink: '#FFE9E2',
  via: { mixtape: reel, again: pull, cabinet: pull, sorry: pull },
  html: `<div class="reel"><p>Starring</p><h2>Valerie as</h2>${roll}</div>`,
  enter: (el) =>
    animate($('.reel', el), [{ transform: 'translateY(90vh)' }, { transform: 'none' }], 3200, 'linear'),
};

// the film runs backwards because he saw something
export const rewind = {
  key: 'rewind',
  bg: '#0D0A0C',
  ink: '#FFE9E2',
  via: { credits: cut },
  html: `<div class="reel"><p>Starring</p><h2>Valerie as</h2>${roll}</div><p class="huge">Wait. Go back.</p><div class="fig">${therapist}</div>`,
  enter(el) {
    const shake = [0, -46, 30, -18, 8, 0].map((y) => ({ transform: `translateY(${y}px)` }));
    animate($('.reel', el), shake, 420, 'linear');
    animate($('.fig', el), popUp, 460, 'ease-out', 300);
    animate($('.huge', el), [{ opacity: 0 }, { opacity: 1 }], 1, 'linear', 420);
  },
};
