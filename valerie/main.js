import { scene } from './art.js';
import { clone } from './git.js';
import { session } from './session.js';
import { openVoting } from './voting.js';

const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const move = (el, frames, ms, easing = 'ease-out', delay = 0) =>
  calm ? null : el.animate(frames, { duration: ms, easing, delay, fill: 'backwards' });

const SPRING = 'cubic-bezier(.3,1.6,.5,1)';
const shown = [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1 }];

function feel(mood) {
  for (const head of $$('.mood')) head.classList.toggle('on', head.dataset.mood === mood);
  if (mood === 'caught')
    move(
      $('#val'),
      [{ transform: 'none' }, { transform: 'translateY(-14px) scaleY(1.03)' }, { transform: 'none' }],
      260,
    );
}

// he squashes like a bath toy when he talks
function squeak() {
  const squash = [
    { transform: 'none' },
    { transform: 'scale(1.05,.93)' },
    { transform: 'scale(.97,1.04)' },
    { transform: 'none' },
  ];
  move($('#bill'), squash, 420);
  move(
    $('#bill-brow'),
    [{ transform: 'none' }, { transform: 'translateY(-9px)' }, { transform: 'none' }],
    900,
  );
}

function blink() {
  if (!calm)
    move($('#bill-eyes'), [{ transform: 'none' }, { transform: 'scaleY(.1)' }, { transform: 'none' }], 170);
  setTimeout(blink, 2200 + Math.random() * 3200);
}

async function typeOut(el) {
  const command = el.dataset.type;
  const span = $('span', el);
  for (let i = calm ? command.length : 1; i <= command.length; i++) {
    span.textContent = command.slice(0, i);
    await wait(18);
  }
  el.classList.add('done');
}

function arrive(el) {
  el.style.opacity = '';
  if (el.dataset.mood) feel(el.dataset.mood);
  if (el.matches('.cmd')) return typeOut(el);
  if (el.matches('.bill')) squeak();
  if (el.matches('.stamp'))
    return move(
      el,
      [
        { opacity: 0, transform: 'scale(2.6)' },
        { opacity: 1, transform: 'none' },
      ],
      240,
      'ease-in',
    );
  if (el.matches('.out'))
    return $$('li', el).forEach((li, i) =>
      move(li, [{ opacity: 0 }, { opacity: 1 }], 1, 'linear', 250 + i * 70),
    );
  if (el.matches('.empty'))
    return $$('i', el).forEach((day, i) => move(day, [{ opacity: 0 }, { opacity: 1 }], 1, 'linear', i * 9));
  if (el.matches('figure'))
    return move(
      el,
      [{ opacity: 0, transform: 'translateY(50px) rotate(9deg)' }, { opacity: 1 }],
      420,
      SPRING,
    );
  move(el, shown, 380);
}

// each line waits until you scroll to it
function listen() {
  const lines = $$('section > *');
  for (const line of lines) line.style.opacity = 0;
  const watcher = new IntersectionObserver(
    (seen) => {
      for (const { target, isIntersecting } of seen) {
        if (!isIntersecting) continue;
        watcher.unobserve(target);
        arrive(target);
      }
    },
    { rootMargin: '0px 0px -14% 0px' },
  );
  for (const line of lines) watcher.observe(line);

  const walls = new IntersectionObserver(
    (seen) => seen.forEach((s) => s.isIntersecting && $('#wall').setAttribute('fill', s.target.dataset.wall)),
    { rootMargin: '-60% 0px -39% 0px' },
  );
  for (const section of $$('section')) walls.observe(section);
}

async function start() {
  $('#room').innerHTML = scene();
  feel('flat');
  blink();
  try {
    $('#paper').innerHTML = session(await clone());
  } catch {
    $('#loading').textContent = "He couldn't open my commits. Refresh and he'll try again.";
    return;
  }
  listen();
  openVoting();
}

start();
