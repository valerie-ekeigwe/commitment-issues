import { $, animate, countUp, popUp } from '../../lib/dom.js';
import { figure } from '../../art/draw.js';
import { githubAge } from '../../data/love.js';

const LINES = [
  [15, 'It still needs a ride home.'],
  [20, 'It can drive but it cannot park.'],
  [25, 'Old enough to know better.'],
  [32, 'It has opinions about olive oil now.'],
  [45, 'It makes a noise when it sits down.'],
  [Infinity, 'It remembers punch cards.'],
];

export function age(year) {
  const years = githubAge(year);
  if (!years) return null;
  return {
    key: 'age',
    bg: '#A9D3FF',
    ink: '#14100F',
    html: `
      <h2>Your GitHub is</h2>
      <p class="num" data-count="${years}">${years}</p>
      <h2>years old.</h2>
      <p class="sum">${LINES.find(([top]) => years <= top)[1]}</p>
      <p class="how">I averaged the ages of the languages you used.</p>
      <div class="fig">${figure('teen')}</div>`,
    enter(el) {
      countUp(el);
      animate($('.fig', el), popUp, 520);
    },
  };
}
