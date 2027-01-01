import { $, animate, countUp, later } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { esc, number, scatter, times } from '../../lib/words.js';
import { figure } from '../../art/draw.js';

const HEART = 'M0 14 C-30 -6 -22 -30 -8 -26 C-3 -25 0 -20 0 -16 C0 -20 3 -25 8 -26 C22 -30 30 -6 0 14 Z';
const COLORS = ['#F4502F', '#FFE9E2', '#650D28'];

const heart = (i) => `
  <svg viewBox="-26 -30 52 46" style="left:${scatter(i) * 96}%;width:calc(var(--u)*${3 + scatter(i + 3) * 5});animation-delay:${-scatter(i + 8) * 7}s">
    <path d="${HEART}" fill="${COLORS[i % 3]}"></path>
  </svg>`;

const walkIn = (from) => [
  { transform: `translateX(${from}vw)` },
  { transform: `translateX(${-Math.sign(from) * 3}%)`, offset: 0.8 },
  { transform: 'none' },
];

export function bond(year) {
  const longest = year.longest;
  if (!longest || longest.days < 60) return null;
  const withSelf = longest.repo.split('/').pop().toLowerCase() === year.login.toLowerCase();
  const partner = withSelf
    ? `<div class="mirror"><div class="fig">${figure('shh')}</div></div>`
    : `<div class="fig pal">${figure('rock')}</div>`;
  return {
    key: 'bond',
    bg: '#FF9DBB',
    ink: '#650D28',
    html: `
      <div class="hearts" aria-hidden="true">${times(16, heart)}</div>
      <div class="two"><div class="fig">${figure('shh')}</div>${partner}</div>
      <div class="tell">
        <h2>Your longest relationship is</h2>
        <p class="num" data-count="${longest.days}">${number(longest.days)}</p>
        <h2>days, with ${withSelf ? 'your own profile page' : esc(longest.name)}.</h2>
      </div>`,
    enter(el) {
      countUp(el);
      animate($('.two > .fig', el), walkIn(-60), 460);
      animate($('.two > :last-child', el), walkIn(60), 460, 'ease-out', 420);
      later(() => play('pop', 0.5), 400);
      later(() => play('thud', 0.5), 820);
    },
  };
}
