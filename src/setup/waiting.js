import { $, calm, isTall } from '../lib/dom.js';
import { esc } from '../lib/words.js';
import { put } from '../art/draw.js';

const STEP = 260;
const COLORS = ['#F4502F', '#FF9DBB', '#FFE9E2', '#F4502F', '#24357A', '#FF9DBB', '#24357A'];
const LINES = [
  [0, 'Looking for everything you committed in 2026.'],
  [6, 'There is a lot in here. Still reading.'],
  [15, 'Big accounts take about half a minute.'],
  [35, 'Almost a minute is the longest this can take.'],
];

// he walks across and leaves a commit behind with every step
export function startWaiting(login) {
  const road = $('#road');
  const him = $('#walker');
  const size = innerWidth / (isTall() ? 9 : 20);
  const across = Math.ceil(innerWidth / size);
  const began = Date.now();
  let at = 0;
  $('#wait h2').innerHTML = login ? `Going through ${esc(login)}'s GitHub.` : 'Going through your GitHub.';
  put(him, 'shh');
  road.style.setProperty('--size', size + 'px');
  road.innerHTML = '<i></i>'.repeat(across);

  const step = () => {
    const seconds = (Date.now() - began) / 1000;
    const line = LINES.findLast(([after]) => seconds >= after)[1];
    if ($('#wait p').textContent !== line) $('#wait p').textContent = line;
    if (calm) return;
    const lap = across + 4;
    if (at % lap === 0) {
      for (const square of road.children) square.style.background = '';
      him.style.transition = 'none';
    } else him.style.transition = '';
    him.style.transform = `translateX(${((at % lap) - 2) * size}px) rotate(${at % 2 ? 3 : -3}deg)`;
    const behind = road.children[(at % lap) - 2];
    if (behind) {
      behind.style.background = COLORS[at % COLORS.length];
      behind.animate(
        [{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: 0.7 }, { transform: 'none' }],
        240,
      );
    }
    at++;
  };
  step();
  const timer = setInterval(step, STEP);
  return () => clearInterval(timer);
}
