import { $$, animate } from '../../lib/dom.js';
import { esc, many, short } from '../../lib/words.js';
import { couples as findCouples } from '../../data/dating.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLORS = ['#F4502F', '#3A52EE', '#12946B', '#650D28', '#7A3FC4', '#B95712'];

export function couples(year) {
  const found = findCouples(year);
  if (!found) return null;
  const names = [...new Set(found.list.map((x) => x.name).filter(Boolean))];
  const block = ({ name, start, months }) => `
    <div class="${name ? '' : 'single'}" style="--start:${start + 1};--months:${months};${name ? `background:${COLORS[names.indexOf(name) % COLORS.length]}` : ''}">
      <b>${name ? esc(short(name, 17)) : 'single'}</b>
    </div>`;
  return {
    key: 'couples',
    bg: '#FFC24A',
    ink: '#14100F',
    html: `
      <h2>You recoupled ${many(found.changes, 'time')}.</h2>
      <p class="sub">${found.single ? `You were single for ${many(found.single, 'month')}.` : 'You were never single.'}</p>
      <div class="months">
        ${found.list.map(block).join('')}
        ${MONTHS.map((m, i) => `<span style="--start:${i + 1}">${m}</span>`).join('')}
      </div>`,
    enter(el) {
      $$('.months div', el).forEach((d, i) =>
        animate(
          d,
          [
            { transform: 'translateY(-110vh)' },
            { transform: 'scaleY(.94)', offset: 0.8 },
            { transform: 'none' },
          ],
          420,
          'ease-in',
          150 + i * 150,
        ),
      );
    },
  };
}
