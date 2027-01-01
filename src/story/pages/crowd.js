import { $$, SPRING, animate } from '../../lib/dom.js';
import { day, esc, scatter, short } from '../../lib/words.js';
import { busiestDate } from '../../data/dating.js';

const COLORS = ['#3A52EE', '#12946B', '#650D28', '#7A3FC4', '#B95712', '#14100F'];
const MOST = 6;

export function crowd(year) {
  const date = busiestDate(year);
  if (!date) return null;
  const when = date.day.endsWith('12-25') ? 'Christmas Day' : day(date.day);
  const shown = date.names.slice(0, MOST);
  const tag = (name, i) => `
    <li style="--tilt:${(scatter(i + 2) - 0.5) * 14}deg;--drop:${scatter(i + 7) * 3};--band:${COLORS[i % COLORS.length]}">
      <span>my name is</span><b>${esc(short(name, 18))}</b>
    </li>`;
  return {
    key: 'crowd',
    bg: '#F4502F',
    ink: '#14100F',
    html: `
      <h2>You saw ${date.names.length} projects on ${when}.</h2>
      <p class="sub">None of them know about each other.${date.names.length > MOST ? ` These are ${MOST} of them.` : ''}</p>
      <ul class="tags">${shown.map(tag).join('')}</ul>`,
    enter(el) {
      $$('.tags li', el).forEach((li, i) =>
        animate(
          li,
          [
            { transform: 'scale(0) rotate(40deg)' },
            { transform: `rotate(${li.style.getPropertyValue('--tilt')})` },
          ],
          340,
          SPRING,
          250 + i * 170,
        ),
      );
    },
  };
}
