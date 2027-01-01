import { $, $$, animate, calm, later, popUp, wait } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { esc, many, times } from '../../lib/words.js';
import { figure } from '../../art/draw.js';
import { coatHtml } from '../../art/coat.js';

export const FACES = {
  'The Vanisher': 'van',
  'Secret Builder': 'trunk',
  'Serial Starter': 'match',
  'Night Shift': 'moon',
  Lifer: 'rock',
  Clockwork: 'toy',
};

const WHY = {
  'The Vanisher': (y) =>
    `You were gone for ${y.gap.days} days, then made ${many(y.days[y.gap.to].length, 'commit')} the day you came back.`,
  'Secret Builder': (y) => `${y.hidden} of your ${y.repos} repos are private.`,
  'Serial Starter': (y) => `You started ${many(y.started.length, 'project')}.`,
  'Night Shift': (y) => `You made ${many(y.night, 'commit')} after midnight.`,
  Lifer: (y) => `${many(y.top.commits.length, 'commit')} went to ${esc(y.top.name)}.`,
  Clockwork: (y) => `You committed on ${many(y.active.length, 'day')}.`,
};

const BUTTONS = 3;

export function reveal(year) {
  const [who] = year.scores[0];
  const score = ([name, n], i) =>
    `<div class="${i ? '' : 'win'}"><span>${name}</span><i style="width:${n}%"></i><b>${n}</b></div>`;
  let open = false;

  const showHim = (el) => {
    play('c2');
    animate($('.big', el), [{ transform: 'scale(1.3)' }, { transform: 'none' }], 260);
    animate($('.fig', el), popUp, 480);
    $$('.why i', el).forEach((i, n) =>
      animate(i, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 420, 'ease-out', 300 + n * 70),
    );
  };

  const openCoat = async (el) => {
    if (open) return;
    open = true;
    play('whoosh', 0.7, 0.9);
    $('.closed p', el).remove();
    $$('.btn', el).forEach((b) => b.remove());
    showHim(el);
    await Promise.all(
      [
        ['.left', -1],
        ['.right', 1],
      ]
        .map(([side, d]) =>
          animate(
            $(side, el),
            [
              { transform: 'none' },
              { transform: `translateX(${-d * 3}%)`, offset: 0.25 },
              { transform: `translateX(${d * 105}%)` },
            ],
            560,
            'cubic-bezier(.65,0,.2,1)',
          ),
        )
        .concat(wait(540)),
    );
    $('.closed', el)?.remove();
  };

  // pull a button sideways, or just press it
  const wireButton = (b, el) => {
    let from = null;
    const undo = () => {
      if (b.disabled) return;
      b.disabled = true;
      play('click', 0.9, 0.7);
      play('pop', 0.6, 0.8);
      b.animate(
        [
          { transform: 'none' },
          { transform: 'translate(40px,-60px) rotate(140deg)', offset: 0.35 },
          { transform: 'translate(90px,110vh) rotate(400deg)' },
        ],
        { duration: calm ? 1 : 620, fill: 'both', easing: 'ease-in' },
      );
      if ($$('.btn', el).every((x) => x.disabled)) later(() => openCoat(el), 260);
    };
    b.onpointerdown = (e) => {
      from = e.clientX;
      b.setPointerCapture(e.pointerId);
    };
    b.onpointermove = (e) => {
      if (from === null || b.disabled) return;
      const pulled = e.clientX - from;
      b.style.translate = `${pulled * 0.6}px 0`;
      if (Math.abs(pulled) > 60) undo();
    };
    b.onpointerup = () => {
      from = null;
      b.style.translate = '';
    };
    b.onclick = undo;
  };

  return {
    key: 'reveal',
    bg: '#F4502F',
    ink: '#14100F',
    html: `
      <div class="cov">
        <div>
          <p class="big">${who.replace(' ', '<br>')}</p>
          <p class="sum">${WHY[who](year)}</p>
          <div class="why">${year.scores.map(score).join('')}</div>
        </div>
        <div class="fig">${figure(FACES[who])}</div>
      </div>
      <div class="closed">
        ${coatHtml}
        <p>So who are you? Undo his buttons.</p>
        ${times(BUTTONS, (i) => `<button type="button" class="btn" aria-label="Button ${i + 1}" style="top:${[36, 54, 84][i]}%"></button>`)}
      </div>`,
    enter(el) {
      open = false;
      $$('.btn', el).forEach((b) => wireButton(b, el));
    },
    // pressing Next opens the coat first
    hold(el) {
      if (open) return false;
      openCoat(el);
      return true;
    },
  };
}
