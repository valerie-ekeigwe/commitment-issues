import { $$, calm } from '../lib/dom.js';
import { coatHtml } from '../art/coat.js';

// how one page turns into the next

const SOFT = 'cubic-bezier(.65,0,.2,1)';
const SPRING = 'cubic-bezier(.3,1.35,.5,1)';

const move = (el, frames, ms, easing = SOFT, delay = 0) =>
  el
    .animate(frames, { duration: calm ? 1 : ms, easing, delay: calm ? 0 : delay, fill: 'both' })
    .finished.catch(() => {});

export function hurry() {
  for (const a of document.getAnimations())
    if (a.effect.getComputedTiming().iterations !== Infinity) a.playbackRate = 6;
}

function paint(el) {
  const s = getComputedStyle(el);
  if (el.dataset.c) return el.dataset.c;
  return el instanceof SVGElement ? s.stroke : s.backgroundColor;
}

function box(el, line) {
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, w: Math.max(r.width, 2), h: line ? 5 : Math.max(r.height, 5), c: paint(el) };
}

const onScreen = (b) => b.y > -b.h && b.y < innerHeight && b.x < innerWidth;

// solid pieces that leave one set of places and land on another
async function fly(from, to, { ms = 560, gap = 16, land } = {}) {
  if (!from.length || !to.length) return;
  const layer = document.createElement('div');
  layer.style.cssText = 'position:fixed;inset:0;z-index:6;pointer-events:none';
  document.body.append(layer);
  const n = Math.max(from.length, to.length);
  await Promise.all(
    Array.from({ length: n }, async (_, i) => {
      const a = from[Math.floor((i * from.length) / n)];
      const b = to[Math.floor((i * to.length) / n)];
      const e = document.createElement('i');
      e.style.cssText = `position:absolute;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;transform-origin:0 0`;
      layer.append(e);
      await move(
        e,
        [
          {
            transform: `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.w / b.w},${a.h / b.h})`,
            background: a.c,
          },
          { transform: 'none', background: b.c },
        ],
        ms,
        SOFT,
        i * gap,
      );
      if (i % 2 === 0) land?.(i / n);
    }),
  );
  layer.remove();
}

const hide = (els) => {
  els.forEach((e) => (e.style.opacity = 0));
  return () => els.forEach((e) => (e.style.opacity = ''));
};

async function morph({ old, next, enter, play }, from, targets, line, thin) {
  const a = from
    .map((e) => box(e))
    .filter(onScreen)
    .map((b) => (thin ? { ...b, y: b.y + b.h / 2 - 3, h: 6 } : b));
  const b = targets.map((e) => [e, box(e, line)]).filter(([, r]) => onScreen(r));
  const show = hide(targets);
  hide(from);
  play('whoosh', 0.5);
  move(old, [{ opacity: 1 }, { opacity: 0 }], 260, 'ease-in');
  await fly(
    a,
    b.map(([, r]) => r),
    { land: (k) => play('click', 0.45, 0.8 + k * 0.6) },
  );
  show();
  enter(true);
}

function slices(old, n, across) {
  old.style.visibility = 'hidden';
  return Array.from({ length: n }, (_, i) => {
    const s = old.cloneNode(true);
    const a = (i * 100) / n;
    const b = 100 - ((i + 1) * 100) / n;
    s.style.visibility = '';
    s.style.zIndex = 5;
    s.style.clipPath = across ? `inset(${a}% 0 ${b - 0.1}% 0)` : `inset(0 ${b - 0.1}% 0 ${a}%)`;
    old.parentNode.append(s);
    return s;
  });
}

export const flows = {
  // the cover breaks into squares and the squares become the year
  async chop({ old, next, enter, play }) {
    const him = old.querySelector('.fig');
    const words = old.querySelector('.cov > div');
    play('pop', 0.5, 0.8);
    move(words, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-20px)' }], 220, 'ease-in');
    await move(
      him,
      [
        { transform: 'none' },
        { transform: 'translateY(12%) scale(1.1,.86)', offset: 0.45 },
        { transform: 'translateY(-130%) scale(.9,1.15)' },
      ],
      420,
      'ease-in',
    );
    const size = Math.max(innerWidth, innerHeight) / 15;
    const from = [];
    for (let y = 0; y < innerHeight; y += size)
      for (let x = 0; x < innerWidth; x += size) from.push({ x, y, w: size + 1, h: size + 1, c: '#F4502F' });
    const days = $$('.grid > :not(.blank)', next);
    const to = from.map((_, i) => box(days[Math.floor((i * days.length) / from.length)]));
    old.style.visibility = 'hidden';
    play('whoosh', 0.7);
    await fly(from, to, { ms: 620, gap: 2 });
    enter();
  },

  // into the empty weeks
  async zoom({ old, next, enter, play }) {
    const spot = old.querySelector('[data-mid]');
    const r = (spot || old).getBoundingClientRect();
    old.style.transformOrigin = `${r.x + r.width / 2}px ${r.y + r.height / 2}px`;
    play('whoosh', 0.7, 0.7);
    enter();
    move(next, [{ transform: 'scale(.72)' }, { transform: 'none' }], 760, 'cubic-bezier(.3,0,.2,1)');
    await move(
      old,
      [
        { transform: 'none', opacity: 1 },
        { transform: 'scale(9)', opacity: 1, offset: 0.72 },
        { transform: 'scale(26)', opacity: 0 },
      ],
      760,
      'cubic-bezier(.7,0,.7,.4)',
    );
  },

  // like the blinds on his window
  async blinds({ old, enter, play }) {
    const s = slices(old, 7, true);
    enter();
    await Promise.all(
      s.map((e, i) => {
        setTimeout(() => play('click', 0.5, 0.8 + i * 0.07), i * 45);
        return move(
          e,
          [{ transform: 'none' }, { transform: `translateX(${i % 2 ? 104 : -104}%)` }],
          440,
          SOFT,
          i * 45,
        );
      }),
    );
    s.forEach((e) => e.remove());
  },

  // a row opens up into its own page
  async open({ old, next, enter, play, name }) {
    const rows = $$('.list button', old);
    const row = rows.find((b) => b.dataset.name === name) || rows[0];
    const r = row.getBoundingClientRect();
    next.style.zIndex = 5;
    play('whoosh', 0.55, 1.1);
    rows.forEach((b) => {
      const up = b.getBoundingClientRect().y < r.y;
      if (b !== row)
        move(b, [{ transform: 'none' }, { transform: `translateY(${up ? -60 : 60}px)`, opacity: 0 }], 300);
    });
    enter(true);
    await move(
      next,
      [
        { clipPath: `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)` },
        { clipPath: 'inset(0px 0px 0px 0px)' },
      ],
      520,
    );
    next.getAnimations().forEach((a) => a.cancel());
    next.style.zIndex = '';
  },

  // two halves pass each other
  async counter({ old, next, enter, play }) {
    const flat = innerWidth > innerHeight;
    const go = (d) => (flat ? `translateY(${d * 100}%)` : `translateX(${d * 100}%)`);
    play('whoosh', 0.5);
    old.style.background = 'none';
    enter(true);
    const half = (sel, d) => {
      move(old.querySelector(sel), [{ transform: 'none' }, { transform: go(-d) }], 520);
      return move(next.querySelector(sel), [{ transform: go(d) }, { transform: 'none' }], 520);
    };
    await Promise.all([half('.pl', 1), half('.gl', -1)]);
    $$('.pl,.gl', next).forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
  },

  rows: (c) => {
    const li = $$('.gl li', c.old);
    li.forEach((e) => (e.dataset.c = '#FFE9E2'));
    return morph(c, li, $$('.lg i', c.next), false, true);
  },
  thin: (c) => morph(c, $$('.lg i', c.old), $$('.bn path', c.next)),
  grow: (c) => morph(c, $$('.bn path', c.old), $$('.code i', c.next)),
  lines: (c) => {
    const b = $$('.iss button', c.next);
    b.forEach((e) => (e.dataset.c = '#14100F'));
    return morph(c, $$('.why i, .flags li', c.old), b, true, true);
  },

  // the whole page is the paper
  async feed({ old, next, enter, play }) {
    const r = next.querySelector('.paper').getBoundingClientRect();
    old.style.transformOrigin = '0 0';
    play('whoosh', 0.6, 0.8);
    await move(
      old,
      [
        { transform: 'none' },
        {
          transform: `translate(${r.x}px,${r.y}px) scale(${r.width / innerWidth},${r.height / innerHeight})`,
        },
      ],
      540,
    );
    enter();
    await move(old, [{ opacity: 1 }, { opacity: 0 }], 140);
  },

  async strips({ old, enter, play }) {
    const n = innerWidth > innerHeight ? 12 : 8;
    const s = slices(old, n);
    play('whoosh', 0.7, 0.7);
    await Promise.all(
      s.map((e, i) => {
        e.style.transformOrigin = `${((i + 0.5) * 100) / n}% 0`;
        const late = ((i * 7) % n) * 34;
        return move(
          e,
          [{ transform: 'none' }, { transform: `translateY(112%) rotate(${i % 2 ? 7 : -7}deg)` }],
          480,
          'cubic-bezier(.6,0,.9,.6)',
          late,
        );
      }),
    );
    s.forEach((e) => e.remove());
    enter();
  },

  // you close your eyes for a second
  async blink({ old, enter, play }) {
    const lids = [
      'bottom:50%;border-radius:0 0 50% 50%/0 0 22% 22%',
      'top:50%;border-radius:50% 50% 0 0/22% 22% 0 0',
    ].map((at) => {
      const e = document.createElement('div');
      e.style.cssText = `position:fixed;left:-15%;right:-15%;height:75%;z-index:6;background:#5F74FF;border:10px solid #14100F;${at}`;
      document.body.append(e);
      return e;
    });
    const go = (from, to, ms, ease) =>
      Promise.all(
        lids.map((e, i) =>
          move(
            e,
            [from, to].map((d) => ({ transform: `translateY(${(i ? 1 : -1) * d}%)` })),
            ms,
            ease,
          ),
        ),
      );
    await go(100, -8, 260, 'cubic-bezier(.5,0,.8,.5)');
    play('thud', 0.5, 1.3);
    old.style.visibility = 'hidden';
    enter();
    await go(-8, 100, 420, 'cubic-bezier(.4,0,.2,1)');
    lids.forEach((e) => e.remove());
  },

  async iris({ old, next, enter, play }) {
    const r = (old.querySelector('.moon, .phone') || old).getBoundingClientRect();
    const at = `at ${r.x + r.width / 2}px ${r.y + r.height / 2}px`;
    next.style.zIndex = 5;
    play('pop', 0.6, 0.8);
    enter();
    await move(
      next,
      [
        { clipPath: `circle(0px ${at})` },
        {
          clipPath: `circle(${Math.max(40, r.height * 0.55 * (r.height < innerHeight * 0.6))}px ${at})`,
          offset: 0.4,
          easing: 'cubic-bezier(.7,0,.6,.5)',
        },
        { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px ${at})` },
      ],
      720,
      SPRING,
    );
    next.getAnimations().forEach((a) => a.cancel());
    next.style.zIndex = '';
  },

  // he drags the next one in himself
  async drag({ old, next, enter, play, glove }) {
    const hand = document.createElement('div');
    hand.innerHTML = `<svg width="110" height="110" viewBox="-35 -35 70 70"><g stroke="#14100F" stroke-width="4">${glove}</g></svg>`;
    hand.style.cssText = 'position:fixed;left:100%;top:46%;z-index:7;margin-left:-60px';
    document.body.append(hand);
    next.style.zIndex = 5;
    enter(true);
    const tugs = [100, 74, 46, 20, 0].map((x, i) => ({
      transform: `translateX(${x}vw) rotate(${i % 2 ? 1 : 0}deg)`,
      easing: SPRING,
    }));
    [0, 1, 2, 3].forEach((i) => setTimeout(() => play('click', 0.6, 0.7 + i * 0.08), i * 190));
    move(
      hand,
      [0, -26, -54, -80, -100].map((x, i) => ({
        transform: `translateX(${x}vw) rotate(${i % 2 ? 14 : -6}deg)`,
        easing: SPRING,
      })),
      780,
      'linear',
    );
    move(old, [{ transform: 'none' }, { transform: 'translateX(-30vw)' }], 780);
    await move(next, tugs, 780, 'linear');
    hand.remove();
    next.getAnimations().forEach((a) => a.cancel());
    next.style.zIndex = '';
  },

  // the coat closes. stay keeps it shut for the next screen to open
  async coat({ old, enter, play, swap, stay }) {
    const coat = document.createElement('div');
    coat.className = 'closed over';
    coat.innerHTML = coatHtml;
    document.body.append(coat);
    const sides = [...coat.children].map((e, i) => [e, i ? 1 : -1]);
    const away = (d) => ({ transform: `translateX(${d * 105}%)` });
    play('whoosh', 0.7, 0.9);
    await Promise.all(
      sides.map(([e, d]) => move(e, [away(d), { transform: 'none' }], 340, 'cubic-bezier(.5,0,.3,1.1)')),
    );
    play('thud', 0.7);
    if (old) old.style.visibility = 'hidden';
    swap?.();
    enter?.();
    if (!stay)
      await Promise.all(
        sides.map(([e, d]) =>
          move(
            e,
            [{ transform: 'none' }, { transform: `translateX(${-d * 3}%)`, offset: 0.25 }, away(d)],
            500,
          ),
        ),
      );
    coat.remove();
  },
  shut: (c) => flows.coat({ ...c, stay: true }),

  // everything shrinks down into the picture you share
  async card({ old, next, enter, play }) {
    await enter();
    const im = next.querySelector('.card');
    await im.decode();
    const r = im.getBoundingClientRect();
    im.style.opacity = 0;
    old.style.transformOrigin = '0 0';
    play('whoosh', 0.6);
    await move(
      old,
      [
        { transform: 'none' },
        {
          transform: `translate(${r.x}px,${r.y}px) scale(${r.width / innerWidth},${r.height / innerHeight})`,
        },
      ],
      560,
    );
    im.style.opacity = '';
    play('thud', 0.5);
    move(im, [{ transform: 'scale(1.06) rotate(2deg)' }, { transform: 'none' }], 320, SPRING);
    await move(old, [{ opacity: 1 }, { opacity: 0 }], 160);
  },

  async back({ old, next, enter, play }) {
    play('whoosh', 0.45, 1.2);
    enter(true);
    move(next, [{ transform: 'translateX(-30%)' }, { transform: 'none' }], 340);
    await move(old, [{ transform: 'none' }, { transform: 'translateX(102%)' }], 340);
    next.getAnimations().forEach((a) => a.cancel());
  },
};

const AFTER = {
  'calendar>gap': 'zoom',
  'projects>spotlight': 'open',
  'spotlight>spotlight': 'counter',
  'spotlight>languages': 'rows',
  'languages>branches': 'thin',
  'branches>diff': 'grow',
  'style>issues': 'lines',
};
const INTO = {
  calendar: 'chop',
  projects: 'blinds',
  clearout: 'feed',
  message: 'strips',
  hours: 'blink',
  bond: 'iris',
  bench: 'drag',
  age: 'blinds',
  reveal: 'shut',
  style: 'blink',
  share: 'card',
};

export const between = (from, to) => AFTER[`${from}>${to}`] || INTO[to] || 'iris';
