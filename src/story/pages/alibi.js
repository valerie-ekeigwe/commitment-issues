import { $, $$, animate, slideIn } from '../../lib/dom.js';
import { day, esc } from '../../lib/words.js';
import { figure } from '../../art/draw.js';
import { state } from '../../state.js';

const COLORS = ['#F4502F', '#3A52EE', '#12946B', '#7A3FC4'];

// where you were while GitHub thought you were gone
export function alibi(year) {
  const { from, to, days } = year.gap;
  if (days < 30 || !state.alibi?.length) return null;
  const page = { key: 'alibi', bg: '#FFE9E2', ink: '#14100F' };

  if (typeof state.alibi === 'string')
    return {
      ...page,
      html: `
        <h2>So where were you?</h2>
        <p class="excuse">"${esc(state.alibi)}"</p>
        <p class="sub">Okay. I believe you.</p>
        <div class="fig">${figure('front')}</div>`,
      enter: (el) => animate($('.excuse', el), slideIn(-60, 0), 360, 'ease-out', 500),
    };

  const spot = (date) => ((Date.parse(date) - Date.parse(from)) / (Date.parse(to) - Date.parse(from))) * 100;
  const job = ({ name, did, start, end }, i) => {
    const left = Math.max(0, spot(start));
    const right = Math.min(100, spot(end));
    return `
      <li style="margin-left:${left}%;width:${right - left}%;background:${COLORS[i]}">
        <b>${name}</b><span>${did}</span>
      </li>`;
  };
  return {
    ...page,
    html: `
      <h2>So where were you?</h2>
      <ul class="jobs">${state.alibi.map(job).join('')}</ul>
      <p class="ends"><span>${day(from)}</span><span>${day(to)}</span></p>
      <p class="sub">Three jobs and a club. GitHub had no idea.</p>`,
    enter(el) {
      $$('.jobs li', el).forEach((li, i) =>
        animate(
          li,
          [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }],
          620,
          'cubic-bezier(.65,0,.2,1)',
          350 + i * 320,
        ),
      );
    },
  };
}
