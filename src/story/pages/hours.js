import { $$, animate, later } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { clock, day, many } from '../../lib/words.js';
import { figure } from '../../art/draw.js';

function headline(year) {
  const [minute, count] = year.busiest;
  const date = minute.slice(5, 10) === '12-25' ? 'Christmas Day' : day(minute);
  if (count > 2) return `You made ${count} commits at ${clock(minute)} on ${date}.`;
  if (year.night) return `You made ${many(year.night, 'commit')} between midnight and 5 AM.`;
  return 'You never committed between midnight and 5 AM. Good for you.';
}

export function hours(year) {
  const most = Math.max(...year.hours);
  const kind = (n, hour) => (n ? (hour < 5 ? 'late' : '') : 'none');
  const bar = (n, hour) => `<i class="${kind(n, hour)}" style="height:${(n / most) * 100}%"></i>`;
  return {
    key: 'hours',
    bg: '#1B1730',
    ink: '#FFE9E2',
    html: `
      <h2>${headline(year)}</h2>
      <div class="fig moon">${figure('moon')}</div>
      <div class="hours">${year.hours.map(bar).join('')}</div>
      <div class="hl"><span>Midnight</span><span>6 AM</span><span>Noon</span><span>6 PM</span><span></span></div>`,
    enter(el) {
      const grow = [
        { transform: 'scaleY(0)' },
        { transform: 'scaleY(1.08)', offset: 0.7 },
        { transform: 'none' },
      ];
      $$('.hours i', el).forEach((i, n) => animate(i, grow, 380, 'ease-out', 180 + n * 28));
      for (let i = 0; i < 6; i++) later(() => play('pop', 0.25, 0.7 + i * 0.12), 200 + i * 110);
    },
  };
}
