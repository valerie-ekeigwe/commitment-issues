import { $, $$, asLanded, calm, isTall } from '../lib/dom.js';
import { turnPage } from '../lib/sound.js';
import { ART } from '../art/characters.js';
import { fit } from '../art/draw.js';
import { between, flows, hurry } from './flow.js';
import { closeDetail } from './project.js';
import { makePages } from './pages/index.js';

let pages = [];
let make = makePages;
let at = 0;
let moving = false;
let queued = 0;
let heard = () => {};

function draw(i) {
  const page = pages[i];
  const el = document.createElement('div');
  at = i;
  closeDetail();
  el.className = `pg pg-${page.key}`;
  el.style.cssText = `background:${page.bg};color:${page.ink}`;
  el.innerHTML = page.html;
  $('#pages').append(el);

  const story = $('#issue');
  story.style.background = page.bg;
  story.style.color = page.ink;
  story.dataset.page = page.key;
  // my session has a set of bars for each drawer
  $('#bars').innerHTML = pages
    .map((p, j) => (p.drawer === page.drawer ? `<i class="${j <= i ? 'd' : ''}"></i>` : ''))
    .join('');
  story.dataset.drawer = page.drawer || '';
  heard(page);
  $('#back').style.visibility = i ? '' : 'hidden';
  $('#next').style.visibility = i < pages.length - 1 ? '' : 'hidden';
  fit(el);
  if (!calm) for (const n of $$('[data-count]', el)) n.textContent = (n.dataset.sign || '') + '0';

  return { next: el, enter: (landed) => asLanded(!!landed, () => page.enter?.(el)) };
}

function jump(i, landed) {
  $('#pages').innerHTML = '';
  draw(i).enter(landed);
}

async function step(by) {
  if (moving) {
    queued = by;
    hurry();
    return;
  }
  if (!pages[at + by]) return;
  if (by > 0 && pages[at].hold?.($('#pages').lastElementChild)) return;
  await travel(at + by, by < 0);
  if (queued) {
    const again = queued;
    queued = 0;
    step(again);
  }
}

export function goTo(key) {
  const to = pages.findIndex((p) => p.key === key);
  if (!moving && to >= 0 && to !== at) travel(to);
}

export const onPage = (run) => (heard = run);

async function travel(to, back) {
  moving = true;
  turnPage();
  const from = pages[at].key;
  const old = $('#pages').lastElementChild;
  old.style.zIndex = 4;
  const now = draw(to);
  const { via, drawer, name } = pages[to];
  const flow = back ? flows.back : via?.[from] || via?.any || flows[between(from, pages[to].key)];
  try {
    await flow({ old, ...now, glove: ART.glove, name, drawer });
  } finally {
    for (const el of [...$('#pages').children]) if (el !== now.next) el.remove();
    now.next.style.zIndex = '';
    moving = false;
  }
}

export function startStory(pagesFrom = makePages) {
  make = pagesFrom;
  pages = make(isTall());
  jump(0);
}

export function wirePlayer() {
  const story = $('#pages');
  $('#next').addEventListener('click', () => step(1));
  $('#back').addEventListener('click', () => step(-1));
  story.addEventListener('click', (e) => {
    if (!e.target.closest('button, a, img, input')) step(e.clientX < innerWidth * 0.3 ? -1 : 1);
  });

  let startX = null;
  story.addEventListener('pointerdown', (e) => (startX = e.target.closest('input') ? null : e.clientX));
  story.addEventListener('touchend', (e) => {
    const moved = e.changedTouches[0].clientX - startX;
    if (startX === null || Math.abs(moved) < 50) return;
    e.preventDefault();
    step(moved < 0 ? 1 : -1);
  });

  addEventListener('keydown', (e) => {
    if ($('#issue').hidden) return;
    if (e.key === 'Escape') closeDetail();
    if (e.target.matches?.('input')) return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });

  let resizing;
  let wasTall = isTall();
  addEventListener('resize', () => {
    clearTimeout(resizing);
    resizing = setTimeout(() => {
      if (wasTall === isTall() || $('#issue').hidden) return;
      wasTall = isTall();
      pages = make(isTall());
      jump(at, true);
    }, 150);
  });
}
