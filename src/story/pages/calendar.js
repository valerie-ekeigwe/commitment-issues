import { $, $$, animate, later } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { day, esc, many } from '../../lib/words.js';

const FIRST = new Date('2026-01-01T12:00:00Z');
const OFFSET = FIRST.getUTCDay();
const DATES = Array.from({ length: 365 }, (_, i) => new Date(+FIRST + i * 864e5).toISOString().slice(0, 10));
const shade = (n) => (n > 12 ? '#FFE9E2' : n > 6 ? '#FF9DBB' : '#F4502F');

const grid = (cells, skip = 0) =>
  `<div class="grid">${'<i class="blank"></i>'.repeat(skip)}${cells.join('')}</div>`;

function describe(year, date) {
  const commits = year.days[date];
  const names = [...new Set(commits.map((c) => esc(c.name)))];
  const list =
    names.length > 4 ? `${names.slice(0, 3).join(', ')} and ${names.length - 3} more` : names.join(', ');
  return `<b>${day(date)}</b><br>${many(commits.length, 'commit')} to ${list}`;
}

export function calendar(year, tall) {
  const middleOfGap = new Date((Date.parse(year.gap.from) + Date.parse(year.gap.to)) / 2)
    .toISOString()
    .slice(0, 10);
  const busiest = [...year.active].sort((a, b) => year.days[b].length - year.days[a].length)[0];
  const cells = DATES.map((date) => {
    const n = year.days[date]?.length;
    if (n)
      return `<button type="button" data-date="${date}" aria-label="${day(date)}, ${many(n, 'commit')}" style="background:${shade(n)}"></button>`;
    return date === middleOfGap ? '<i data-mid></i>' : '<i></i>';
  });
  const half = 27 * 7 - OFFSET;
  const grids = tall ? grid(cells.slice(0, half), OFFSET) + grid(cells.slice(half)) : grid(cells, OFFSET);

  return {
    key: 'calendar',
    bg: '#16255E',
    ink: '#FFE9E2',
    html: `
      <h2>You committed on ${many(year.active.length, 'day')} in 2026.</h2>
      <div class="grids">${grids}</div>
      <p class="day" aria-live="polite">${describe(year, busiest)}</p>`,
    enter(el) {
      $$('[data-date]', el).forEach((b, i) => {
        const wave = Math.min(i * 170, 3000);
        animate(
          b,
          [{ transform: 'scale(0)' }, { transform: 'scale(3)', offset: 0.5 }, { transform: 'none' }],
          460,
          'ease-out',
          350 + wave,
        );
        if (i < 24) later(() => play('pop', 0.35, 0.8 + i * 0.1), 420 + wave);
        const tell = () => {
          $('.day', el).innerHTML = describe(year, b.dataset.date);
          play('click', 0.3, 1.2);
        };
        b.onpointerenter = b.onfocus = b.onclick = tell;
      });
    },
  };
}
