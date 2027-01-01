import { $, $$, SPRING, animate, calm, isTall, slideIn } from '../lib/dom.js';
import { fit } from '../art/draw.js';
import { play, turnPage } from '../lib/sound.js';
import { flows } from '../story/flow.js';

const ROOMS = {
  door: '#F4502F',
  wait: '#16255E',
  ask: '#FF9DBB',
  extra: '#FFC24A',
  read: '#0D0A0C',
  issue: '#F4502F',
};

// squares fill the screen, starting from wherever you clicked
async function squares(color, x, y, swap) {
  const layer = $('#squares');
  const size = innerWidth / (isTall() ? 7 : 16);
  const across = Math.ceil(innerWidth / size);
  const down = Math.ceil(innerHeight / size);
  layer.style.display = 'block';
  const filled = Array.from({ length: across * down }, (_, i) => {
    const left = (i % across) * size;
    const top = Math.floor(i / across) * size;
    const el = document.createElement('i');
    el.style.cssText = `position:absolute;left:${left - 0.5}px;top:${top - 0.5}px;width:${size + 1}px;height:${size + 1}px;background:${color}`;
    layer.append(el);
    return el.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
      duration: calm ? 1 : 210,
      delay: calm ? 0 : Math.hypot(left + size / 2 - x, top + size / 2 - y) * 0.28,
      fill: 'both',
      easing: 'ease-out',
    }).finished;
  });
  await Promise.all(filled);
  swap();
  layer.style.display = 'none';
  layer.innerHTML = '';
}

export async function go(room, event) {
  const next = $('#' + room);
  const swap = () => {
    for (const name of Object.keys(ROOMS)) $('#' + name).hidden = name !== room;
    document.documentElement.className = '';
    fit(next);
  };
  if (room === 'extra') play('coat');
  else turnPage();
  if (room === 'extra') await flows.coat({ swap });
  else await squares(ROOMS[room], event?.clientX || innerWidth / 2, event?.clientY || innerHeight / 2, swap);
  if (['issue', 'read', 'wait'].includes(room)) return;
  $$('h2, .pick, li, .r > .fig, form', next).forEach((el, i) =>
    animate(el, slideIn(0, 26), 300, SPRING, i * 35),
  );
}
