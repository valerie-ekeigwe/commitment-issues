import { $, animate, popUp } from '../../lib/dom.js';
import { esc, many, number } from '../../lib/words.js';
import { figure } from '../../art/draw.js';
import { kept, state } from '../../state.js';

export function cover(year) {
  const extras = kept().length;
  const name = esc(state.data.login.split('-')[0]);
  return {
    key: 'cover',
    bg: '#F4502F',
    ink: '#14100F',
    html: `
      <div class="cov">
        <div>
          <p class="cmd">git commit -m</p>
          <p class="big">"${name} has<br>commitment<br>issues"</p>
          <p class="sum">The 2026 issue<br>
            ${many(year.commits.length, 'commit')}, ${many(year.projects.length, 'project')}${extras ? `, ${many(extras, 'thing')} not on GitHub` : ''}
            ${state.data.partial ? `<br>From your latest ${number(year.commits.length)} commits` : ''}</p>
        </div>
        <div class="fig">${figure('shh')}</div>
      </div>`,
    enter: (el) => animate($('.fig', el), popUp, 520),
  };
}
