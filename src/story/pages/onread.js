import { $, $$, SPRING, animate, countUp } from '../../lib/dom.js';
import { esc } from '../../lib/words.js';
import { state } from '../../state.js';

// only mine for now. LinkedIn won't let a website read anyone's posts
export function onread() {
  const mine = state.linkedin;
  if (!mine) return null;
  const months = [...'JFMAMJJASOND'];
  return {
    key: 'onread',
    bg: '#A9D3FF',
    ink: '#14100F',
    html: `
      <h2>You posted on LinkedIn once.</h2>
      <ol class="posted">${months
        .map((m, i) => `<li>${i === mine.month ? `<b>${esc(mine.about)}</b>` : ''}<span>${m}</span></li>`)
        .join('')}</ol>
      <div class="looked">
        <p class="num" data-count="${mine.views}">${mine.views}</p>
        <p class="sub">people have looked at your profile since October. Post something for them.</p>
      </div>`,
    enter(el) {
      countUp(el);
      $$('.posted li', el).forEach((li, i) =>
        animate(li, [{ opacity: 0 }, { opacity: 1 }], 200, 'ease-out', i * 60),
      );
      const drop = [
        { transform: 'translateY(-60%) rotate(8deg)', opacity: 0 },
        { transform: 'rotate(-4deg)', opacity: 1 },
      ];
      animate($('.posted b', el), drop, 420, SPRING, 900);
    },
  };
}
