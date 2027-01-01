import { $$, animate, later } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { esc } from '../../lib/words.js';

const COLORS = ['#F4502F', '#FF9DBB', '#FFC24A', '#A9D3FF', '#FFE9E2'];
const NOT_REALLY = /^(CSS|HTML|SCSS|Shell|Dockerfile|Makefile)$/;

export function languages(year) {
  const top = year.languages.filter(([name]) => !NOT_REALLY.test(name)).slice(0, 5);
  if (!top.length) return null;
  const total = top.reduce((sum, [, n]) => sum + n, 0);
  const bar = ([name, n], i) => {
    const width = Math.max(1.5, (n / top[0][1]) * 78);
    const outside = width < 27 ? `class="out" style="left:${width}%"` : '';
    return `<div><i style="width:${width}%;background:${COLORS[i]}"></i><b ${outside}>${esc(name)}</b><span>${Math.max(1, Math.round((n / total) * 100))}%</span></div>`;
  };
  return {
    key: 'languages',
    bg: '#3A52EE',
    ink: '#FFE9E2',
    html: `<h2>You mostly write ${esc(top[0][0])}.</h2><div class="lg">${top.map(bar).join('')}</div>`,
    enter(el) {
      const grow = [
        { transform: 'scaleX(0)' },
        { transform: 'scaleX(1.02)', offset: 0.8 },
        { transform: 'none' },
      ];
      $$('.lg i', el).forEach((i, n) => {
        animate(i, grow, 480, 'ease-out', 200 + n * 130);
        later(() => play('c0', 0.4, 1 - n * 0.1), 250 + n * 130);
      });
    },
  };
}
