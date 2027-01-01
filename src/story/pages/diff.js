import { $, calm, countUp } from '../../lib/dom.js';
import { many, number, scatter, times } from '../../lib/words.js';

export function diff(year) {
  if (!year.added) return null;
  const ratio = Math.max(1, Math.round(year.added / Math.max(1, year.deleted)));
  const said =
    year.deleted > year.added
      ? 'You deleted more than you wrote.'
      : `You wrote about ${many(ratio, 'line')} for every line you deleted.`;
  const every = Math.max(5, ratio);
  const color = (i) => (i % every === every - 4 ? '#F4502F' : i % 2 ? '#12946B' : '#0F8560');
  const lines = times(
    46,
    (i) => `<div><i style="width:${30 + scatter(i) * 68}%;background:${color(i)}"></i></div>`,
  );
  return {
    key: 'diff',
    bg: '#FFE9E2',
    ink: '#14100F',
    html: `
      <div class="code"><div class="run">${lines}${lines}</div></div>
      <h2>You wrote</h2>
      <p class="num plus ${year.added > 999999 ? 'long' : ''}" data-count="${year.added}" data-sign="+">+${number(year.added)}</p>
      <h2>lines and deleted</h2>
      <p class="num minus" data-count="${year.deleted}" data-sign="-">-${number(year.deleted)}</p>
      <p class="sum">${said}</p>`,
    enter(el) {
      countUp(el);
      if (calm) return;
      $('.run', el).animate([{ transform: 'none' }, { transform: 'translateY(-50%)' }], {
        duration: 14000,
        iterations: Infinity,
      });
    },
  };
}
