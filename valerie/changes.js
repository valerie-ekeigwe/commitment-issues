// how you get from one drawer to the next. the last thing on one page is the first thing on the other
import { $, $$, calm, isTall, wait } from '../src/lib/dom.js';
import { play } from '../src/lib/sound.js';
import { fly, morph, move } from '../src/story/flow.js';

const SPRING = 'cubic-bezier(.3,1.35,.5,1)';
const COLORS = ['#F4502F', '#FF9DBB', '#FFC24A', '#5CC7A3', '#A9D3FF'];

function stage(html = '') {
  const el = document.createElement('div');
  el.className = 'stage';
  el.innerHTML = html;
  document.body.append(el);
  return el;
}

const put = (parent, { x, y, w, h }, color) => {
  const el = document.createElement('i');
  el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${color}`;
  parent.append(el);
  return el;
};

export const cut = async ({ enter }) => enter();
export const stretch = (c) => morph(c, $$('.roll b', c.old), $$('.jobs li', c.next));

// the drawer comes at you and the files fly out
export async function pull({ old, next, enter, drawer }) {
  const front = $(`[data-drawer="${drawer}"]`, old);
  if (!front) return enter();
  const r = front.getBoundingClientRect();
  const s = (innerWidth * (isTall() ? 0.94 : 0.72)) / r.width;
  const wide = r.width * s;
  const left = (innerWidth - wide) / 2;
  const top = innerHeight - r.height * s * 0.9;
  const scene = stage();
  const wash = put(scene, { x: 0, y: 0, w: innerWidth, h: innerHeight }, next.style.backgroundColor);
  const files = COLORS.map((c, i) =>
    put(
      scene,
      {
        x: left + wide * (0.05 + i * 0.015),
        y: top * (0.34 + i * 0.13),
        w: wide * (0.9 - i * 0.03),
        h: innerHeight,
      },
      c,
    ),
  );
  files.forEach((f, i) => {
    f.className = 'file';
    f.style.setProperty('--tab', `${4 + i * 19}%`);
    f.style.transform = 'translateY(110vh)';
  });
  const big = front.cloneNode(true);
  big.style.cssText += `;position:absolute;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px;transform-origin:0 0`;
  scene.append(big);
  play('coat');

  move(wash, [{ opacity: 0 }, { opacity: 1 }], 420);
  const grown = `translate(${left - r.x}px,${top - r.y}px) scale(${s})`;
  await move(big, [{ transform: 'none' }, { transform: grown }], 560, SPRING);
  old.style.visibility = 'hidden';
  await Promise.all(
    files.map((f, i) =>
      move(f, [{ transform: 'translateY(110vh)' }, { transform: 'none' }], 380, SPRING, i * 80),
    ),
  );

  const days = $$('.grid > :not(.blank)', next);
  const drop = move(
    big,
    [{ transform: grown }, { transform: `${grown} translateY(160%)` }],
    420,
    'ease-in',
    120,
  );
  if (!days.length) {
    files.forEach((f, i) =>
      move(
        f,
        [{ transform: 'none' }, { transform: `translateY(-${120 + i * 10}vh) rotate(${i * 5 - 10}deg)` }],
        460,
        'ease-in',
        i * 50,
      ),
    );
    await drop;
    enter();
    await move(scene, [{ opacity: 1 }, { opacity: 0 }], 240);
    scene.remove();
    return;
  }
  const pieces = files.flatMap((f, i) => {
    const b = f.getBoundingClientRect();
    return Array.from({ length: 26 }, (_, n) => ({
      x: b.x + ((n % 13) * b.width) / 13,
      y: b.y + (n > 12 ? 60 : 0),
      w: b.width / 13,
      h: 60,
      c: COLORS[i],
    }));
  });
  const to = days.map((d) => {
    const b = d.getBoundingClientRect();
    return {
      x: b.x,
      y: b.y,
      w: b.width,
      h: b.height,
      c: d.tagName === 'BUTTON' ? d.style.background : '#26387C',
    };
  });
  files.forEach((f) => f.remove());
  await fly(pieces, to, { ms: 640, gap: 1.6 });
  enter();
  scene.remove();
}

// the empty days start bouncing, turn into a beat and squash into a cassette
const HEIGHTS = [5, 8, 7, 11, 9, 12, 8, 11, 7, 9, 12, 10, 8, 10, 7, 11, 8, 6];
export async function squash({ old, next, enter }) {
  const from = $$('.void i', old).map((i) => i.getBoundingClientRect());
  const tall = isTall();
  const cols = tall ? 12 : 18;
  const size = Math.min((innerWidth * 0.94) / cols, (innerHeight * 0.66) / 16);
  const start = (innerWidth - cols * size) / 2;
  const filled = Array(cols).fill(0);
  const scene = stage();
  const wash = put(scene, { x: 0, y: 0, w: innerWidth, h: innerHeight }, '#16255E');
  move(wash, [{ opacity: 0 }, { opacity: 1 }], 300);

  const blocks = from.map((r, i) => {
    let col = (i * 7) % cols;
    for (let n = 0; filled[col] >= HEIGHTS[col] + (tall ? 5 : 0) && n < cols; n++) col = (col + 1) % cols;
    const row = filled[col]++;
    const at = { x: start + col * size, y: innerHeight - (row + 1) * size, w: size - 3, h: size - 3 };
    const el = put(scene, at, row > 5 ? COLORS[(col + (row >> 1)) % 5] : '#3A52EE');
    return { el, r, at, col, row };
  });

  await Promise.all(
    blocks.map(({ el, r, at }, i) =>
      move(
        el,
        [
          {
            transform: `translate(${r.x - at.x}px,${r.y - at.y}px) scale(${r.width / at.w})`,
            background: '#26387C',
          },
          {
            transform: `translate(${(r.x - at.x) / 2}px,${-innerHeight * (0.25 + (i % 5) * 0.08)}px) rotate(${(i % 7) * 50}deg)`,
            offset: 0.55,
          },
          { transform: 'none' },
        ],
        760,
        'ease-in-out',
        (i % 23) * 22,
      ),
    ),
  );
  play('stamp', 0.4);
  await Promise.all(
    blocks.map(({ el, col, row }) => {
      const hop = [0, 1, 0.1, 0.8, 0].map((n, k) => ({
        transform: `translateY(${-row * size * 0.34 * n * (((col + k) % 3) / 2)}px)`,
      }));
      return move(el, hop, 980, 'ease-in-out', (col % 4) * 30);
    }),
  );

  const him = $('.cassette', next).getBoundingClientRect();
  move(wash, [{ background: '#16255E' }, { background: next.style.backgroundColor }], 380);
  await Promise.all(
    blocks.map(({ el, at }, i) =>
      move(
        el,
        [
          { transform: 'none' },
          {
            transform: `translate(${him.x + (him.width * (i % 16)) / 16 - at.x}px,${him.y + (him.height * (i % 10)) / 10 - at.y}px) scale(1.1)`,
          },
        ],
        400,
        'ease-in',
        i % 40,
      ),
    ),
  );
  play('button', 0.8);
  enter();
  scene.remove();
  await move(
    $('.him', next),
    [{ transform: 'scale(1.16,.7)' }, { transform: 'scale(.94,1.1)', offset: 0.5 }, { transform: 'none' }],
    420,
    SPRING,
  );
}

// he pulls the tape out and it turns into film
export async function reel({ old, next, enter }) {
  const r = $('.cassette', old).getBoundingClientRect();
  const W = innerWidth;
  const H = innerHeight;
  const x = r.x + r.width / 2;
  const y = r.bottom - 8;
  const d = isTall()
    ? `M${x} ${y} C${x} ${H * 1.04} ${W * 1.05} ${H * 0.98} ${W * 0.8} ${H * 0.7} S${W * -0.1} ${H * 0.62} ${W * 0.24} ${H * 0.4} S${W * 1.05} ${H * 0.34} ${W * 0.8} ${H * 0.12} S${W * 0.4} ${H * -0.1} ${W * 0.4} ${H * -0.3}`
    : `M${x} ${y} C${x} ${H * 1.02} ${x + W * 0.16} ${H * 1.02} ${x + W * 0.2} ${H * 0.7} S${W * 0.72} ${H * 0.2} ${W * 0.78} ${H * 0.55} S${W * 0.95} ${H * 0.9} ${W * 1.25} ${H * 0.4}`;
  const scene = stage(`
    <svg width="${W}" height="${H}" fill="none"><g>
      <path class="tape" d="${d}" stroke="#14100F"/><path class="holes" d="${d}" stroke="#FFE9E2"/>
      <path class="core" d="${d}" stroke="#14100F"/><path class="shots" d="${d}"/><path class="shots pink" d="${d}"/></g></svg>
    <svg class="hand" viewBox="0 0 320 110"><g stroke="#14100F" stroke-width="5" stroke-linejoin="round">
      <path d="M110 10 H330 V100 H110 Z" fill="#3A52EE"/><path d="M114 20 C74 10 34 20 10 34 C-6 44 0 64 14 62 L46 56 C28 66 24 82 40 88 C64 96 94 92 114 88 Z" fill="#FFB8CC"/></g></svg>`);
  const [tape, holes, core, shots, pink] = ['tape', 'holes', 'core', 'shots', 'pink'].map((c) =>
    $(`.${c}`, scene),
  );
  const hand = $('.hand', scene);
  const length = tape.getTotalLength();
  const u = Math.min(W, H) / 100;
  tape.style.strokeWidth = `${u * 2.2}px`;
  tape.style.strokeDasharray = length;
  tape.style.strokeDashoffset = length;
  for (const p of [holes, core, shots, pink]) p.style.opacity = 0;

  const grab = `translate(${x - 20}px,${y - 30}px)`;
  await move(hand, [{ transform: `translate(${W}px,${H * 0.3}px)` }, { transform: grab }], 420);
  play('coat');
  move(
    hand,
    [
      { transform: grab },
      { transform: `translate(${W * 0.55}px,${H * 0.3}px)`, offset: 0.6 },
      { transform: `translate(${W * 1.1}px,${H * 0.3}px)` },
    ],
    820,
    'ease-in',
  );
  await move(tape, [{ strokeDashoffset: length }, { strokeDashoffset: 0 }], 820, 'ease-in');

  const fat = u * 30;
  shots.style.strokeWidth = `${fat * 0.56}px`;
  shots.style.strokeDasharray = `${u * 24} ${u * 5}`;
  pink.style.strokeWidth = shots.style.strokeWidth;
  pink.style.strokeDasharray = `${u * 24} ${u * 34}`;
  holes.style.strokeWidth = `${fat * 0.88}px`;
  holes.style.strokeDasharray = `${u * 2.4} ${u * 3}`;
  core.style.strokeWidth = `${fat * 0.66}px`;
  scene.style.background = '#7A3FC4';
  move(scene, [{ backgroundColor: 'transparent' }, { backgroundColor: '#7A3FC4' }], 420);
  await move(tape, [{ strokeWidth: `${u * 2.2}px` }, { strokeWidth: `${fat}px` }], 420, SPRING);
  for (const p of [holes, core, shots, pink]) p.style.opacity = '';
  const run = [{ strokeDashoffset: 0 }, { strokeDashoffset: -u * 29 * 6 }];
  move(holes, [{ strokeDashoffset: 0 }, { strokeDashoffset: -u * 5.4 * 32 }], 1300, 'ease-in');
  move(pink, run, 1300, 'ease-in');
  await move(shots, run, 1300, 'ease-in');
  old.style.visibility = 'hidden';
  await move(scene, [{ backgroundColor: '#7A3FC4' }, { backgroundColor: '#0D0A0C' }], 200);
  enter();
  await move(
    $('g', scene),
    [{ transform: 'none' }, { transform: `translateX(${W * 1.4}px)` }],
    calm ? 1 : 420,
    'ease-in',
  );
  next.style.opacity = '';
  scene.remove();
}

// the jobs drop into the last drawer and it slams
export async function file({ old, next, enter }) {
  const drawer = $('[data-drawer="linkedin"]', next);
  const to = drawer.getBoundingClientRect();
  const scene = stage();
  const jobs = $$('.jobs li', old).map((li) => {
    const r = li.getBoundingClientRect();
    const el = put(scene, { x: r.x, y: r.y, w: r.width, h: r.height }, li.style.background);
    el.className = 'job';
    return { el, r };
  });
  move(drawer, [{ transform: 'none' }, { transform: 'scale(1.14) translateY(12%)' }], 300);
  move(old, [{ opacity: 1 }, { opacity: 0 }], 320);
  await Promise.all(
    jobs.map(({ el, r }, i) => {
      const scale = `scale(${(to.width * 0.8) / r.width},.9)`;
      const dx = to.x + to.width / 2 - (r.x + r.width / 2);
      const dy = to.y - (r.y + r.height / 2);
      return move(
        el,
        [
          { transform: 'none' },
          {
            transform: `translate(${dx * 0.8}px,${-r.y - 20 + i * 24}px) rotate(${i * 9 - 14}deg) ${scale}`,
            offset: 0.55,
          },
          { transform: `translate(${dx}px,${dy}px) ${scale.replace(',.9', ',.1')}` },
        ],
        900,
        'ease-in-out',
        i * 170,
      );
    }),
  );
  scene.remove();
  await wait(120);
  play('stamp', 0.9);
  move(drawer, [{ transform: 'scale(1.14) translateY(12%)' }, { transform: 'none' }], 110, 'ease-in');
  const slam = [0, 9, -7, 4, 0].map((x) => ({ transform: `translateX(${x}px)` }));
  move($('.cabinet', next), slam, 260, 'linear', 90);
  enter();
}
