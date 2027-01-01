import { $$, animate } from '../../lib/dom.js';
import { esc, short, times } from '../../lib/words.js';
import { flings as findFlings } from '../../data/dating.js';

const COLORS = ['#F4502F', '#FFC24A', '#12946B', '#FF9DBB', '#3A52EE', '#FFE9E2', '#7A3FC4'];
const INK = '#14100F';
const MOST = 7;

// one toothbrush per project, leaning in a cup
function brush(name, i, total) {
  const middle = (total - 1) / 2;
  const x = 300 + (i - middle) * 44;
  const lean = (i - middle) * 9;
  const color = COLORS[i % COLORS.length];
  const dark = ['#12946B', '#3A52EE', '#7A3FC4', '#F4502F'].includes(color);
  return `
    <g transform="rotate(${lean} ${x} 470)"><g class="brush">
      <rect x="${x - 17}" y="70" width="34" height="400" rx="15" fill="${color}"></rect>
      <rect x="${x + 15}" y="84" width="24" height="76" fill="#FFE9E2"></rect>
      ${times(3, (n) => `<path d="M${x + 15} ${103 + n * 19} H${x + 39}"></path>`)}
      <text transform="translate(${x + 8} 352) rotate(-90)" fill="${dark ? '#FFE9E2' : INK}" stroke="none">${esc(short(name, 12))}</text>
    </g></g>`;
}

export function flings(year) {
  const names = findFlings(year);
  if (!names) return null;
  const shown = names.slice(0, MOST);
  return {
    key: 'flings',
    bg: '#A9D3FF',
    ink: INK,
    html: `
      <div class="side">
        <h2>You left a toothbrush at ${names.length} places.</h2>
        <p class="sub">That's how many projects got one or two commits from you.</p>
      </div>
      <svg class="cup" viewBox="0 0 600 600" aria-hidden="true" stroke="${INK}" stroke-width="7" stroke-linejoin="round">
        ${shown.map((name, i) => brush(name, i, shown.length)).join('')}
        <path d="M150 370 H450 L424 590 H176 Z" fill="#FFE9E2"></path>
        <path d="M157 428 H443 L437 478 H163 Z" fill="#F4502F"></path>
      </svg>`,
    enter(el) {
      $$('.brush', el).forEach((b, i) =>
        animate(
          b,
          [
            { transform: 'translateY(-700px)' },
            { transform: 'translateY(14px)', offset: 0.8 },
            { transform: 'none' },
          ],
          420,
          'ease-in',
          200 + i * 160,
        ),
      );
    },
  };
}
