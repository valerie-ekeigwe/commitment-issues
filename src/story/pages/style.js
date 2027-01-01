import { $, $$, animate, slideIn } from '../../lib/dom.js';
import { day, esc, many } from '../../lib/words.js';
import { figure } from '../../art/draw.js';
import { attachment } from '../../data/love.js';

function evidence(year, a) {
  const names = [...new Set(year.days[a.clingy].map((c) => c.name))];
  const clung = `You made ${a.most} commits on ${day(a.clingy)}${names.length === 1 ? `, all to ${esc(names[0])}` : ''}.`;
  const left = `You left on ${day(year.gap.from)} and didn't come back for ${year.gap.days} days.`;
  return {
    both: `${clung} ${left}`,
    avoidant: left,
    anxious: clung,
    quiet: `You committed on ${many(year.active.length, 'day')} all year.`,
    secure: `Your longest break all year was ${many(year.gap.days, 'day')}.`,
  }[a.kind];
}

export function style(year) {
  const a = attachment(year);
  return {
    key: 'style',
    bg: '#650D28',
    ink: '#FFE9E2',
    html: `
      <div class="cov">
        <div>
          <p class="label">Your attachment style is</p>
          <p class="big">${a.name.replace(' ', '<br>')}</p>
          <p class="sum">${evidence(year, a)}</p>
          <ul class="flags">
            <li><b>Red flag</b>${a.red}</li>
            <li><b>Green flag</b>${a.green}</li>
          </ul>
        </div>
        <div class="fig">${figure('front')}</div>
      </div>`,
    enter(el) {
      animate($('.big', el), [{ transform: 'scale(1.2)' }, { transform: 'none' }], 260);
      $$('.sum, .flags li', el).forEach((e, i) => animate(e, slideIn(0, 24), 300, 'ease-out', 250 + i * 160));
    },
  };
}
