import { $$, SPRING, animate, later, slideIn } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { esc, many, times } from '../../lib/words.js';
import { figure } from '../../art/draw.js';

const COLORS = [
  '#F4502F',
  '#3A52EE',
  '#12946B',
  '#650D28',
  '#D9557C',
  '#0B6B4D',
  '#B95712',
  '#14100F',
  '#7A3FC4',
];
const INK = '#14100F';
const TRUNK = 16;
const WIDE = { w: 560, h: 470, row: 46, gap: 96, reach: 190, name: 24, gapName: 30 };
const NARROW = { w: 354, h: 550, row: 52, gap: 120, reach: 104, name: 21, gapName: 26 };

function branch(p, y, color, size) {
  const n = p.commits.length;
  const dots = Math.min(18, n);
  const x = TRUNK + 38;
  const length = Math.min(size.reach, 26 + n * 9);
  const spot = (i) => x + (dots < 2 ? 0 : (i * length) / (dots - 1));
  return `
    <g class="bn">
      <path d="M${TRUNK} ${y - 20} C${TRUNK} ${y} ${TRUNK + 10} ${y} ${x} ${y} L${x + length} ${y}" fill="none" stroke="${color}" stroke-width="7"></path>
      ${times(dots, (i) => `<circle cx="${spot(i)}" cy="${y}" r="${n > 9 ? 5 : 7}" fill="${color}"></circle>`)}
      <text x="${x + length + 16}" y="${y + 8}" font-size="${size.name}">${esc(p.name)}</text>
    </g>`;
}

const nothing = (days, y, size) => `
  <path d="M${TRUNK} ${y - 8} V${y + size.gap - 26}" stroke="#FFC24A" stroke-width="12"></path>
  <path d="M${TRUNK} ${y - 8} V${y + size.gap - 26}" stroke="${INK}" stroke-width="7" stroke-dasharray="2 14"></path>
  <text x="${TRUNK + 34}" y="${y + size.gap / 2 - 10}" font-size="${size.gapName}">${days} days of nothing</text>`;

export function branches(year, tall) {
  const list = [...year.started]
    .sort((a, b) => b.commits.length - a.commits.length)
    .slice(0, 10)
    .sort((a, b) => (a.commits[0].at < b.commits[0].at ? -1 : 1));
  if (!list.length) return null;

  const size = tall ? NARROW : WIDE;
  const after = year.gap.days > 20 ? list.findIndex((p) => p.commits[0].day >= year.gap.to) : -1;
  const row = Math.min(size.row, (size.h - size.gap - 30) / list.length);
  let y = 22;
  let drawn = '';
  list.forEach((p, i) => {
    if (i && i === after) {
      drawn += nothing(year.gap.days, y, size);
      y += size.gap;
    }
    drawn += branch(p, y, COLORS[i % COLORS.length], size);
    y += row;
  });

  return {
    key: 'branches',
    bg: '#FFC24A',
    ink: INK,
    html: `
      <h2>You started ${many(year.started.length, 'project')} this year.</h2>
      <svg class="tree" viewBox="0 0 ${size.w} ${size.h}" preserveAspectRatio="${tall ? 'xMinYMin' : 'xMidYMid'}">
        <path d="M${TRUNK} 0 V${y - row + 4}" stroke="${INK}" stroke-width="7"></path>${drawn}
      </svg>
      <div class="fig wide-only">${figure('front')}</div>`,
    enter(el) {
      $$('.bn', el).forEach((b, i) => {
        const wait = 250 + i * 130 + (after > 0 && i >= after ? 350 : 0);
        animate(b, slideIn(-40, 0), 320, SPRING, wait);
        later(() => play('click', 0.5, 0.8 + i * 0.06), wait + 30);
      });
    },
  };
}
