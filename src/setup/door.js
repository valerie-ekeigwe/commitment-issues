import { $, $$, animate, popUp, wait } from '../lib/dom.js';
import { play } from '../lib/sound.js';
import { put } from '../art/draw.js';
import { privateYear, publicYear } from '../data/github.js';
import { VALERIES_THINGS, state } from '../state.js';
import { ask } from './ask.js';

const INSTALL = 'https://github.com/apps/commitment-issues/installations/new';
const TRAIL = ['#FF9DBB', '#FFB38A', '#FFE9E2', '#D93C1C'];
const WHY = {
  missing: "I can't find anyone on GitHub with that name.",
  busy: 'Too many people are looking right now. Try again in a minute.',
  offline: "GitHub didn't answer. Try again in a minute.",
  signin: 'Your sign-in expired. Try again.',
};

const wall = $('.wall');
let brick;

function buildWall() {
  const size = Math.max(30, innerWidth / 34);
  const across = Math.ceil(innerWidth / size);
  brick = { size, across };
  wall.style.gridTemplateColumns = `repeat(${across}, ${size}px)`;
  wall.style.gridAutoRows = size + 'px';
  wall.innerHTML = '<i></i>'.repeat(across * Math.ceil(innerHeight / size));
}

let lastBrick;
function followPointer(e) {
  const i = Math.floor(e.clientY / brick.size) * brick.across + Math.floor(e.clientX / brick.size);
  if (i !== lastBrick && wall.children[i]) {
    lastBrick = i;
    const color = TRAIL[i % TRAIL.length];
    wall.children[i].animate(
      [{ background: color }, { background: color, offset: 0.3 }, { background: '#EB4826' }],
      1500,
    );
  }
  const r = $('#spy').getBoundingClientRect();
  const angle = Math.atan2(e.clientY - r.top - r.height * 0.28, e.clientX - r.left - r.width / 2);
  for (const pupil of $$('#spy .ey circle'))
    pupil.style.transform = `translate(${Math.cos(angle) * 9}px, ${Math.sin(angle) * 7}px)`;
}

function complain(text) {
  $('#say').textContent = text;
  play('click', 0.7, 0.5);
  const shake = [0, -9, 9, -6, 4, 0].map((x) => ({ transform: `translateX(${x}px)` }));
  animate($('#lookup'), shake, 300);
}

function meet(data, more) {
  Object.assign(state, { data, demo: false, signedIn: false, things: [] }, more);
  $('#say').textContent = '';
  ask();
}

async function lookUp(e) {
  e.preventDefault();
  const button = $('#lookup button');
  const login = $('#who')
    .value.trim()
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '')
    .replace(/^@|\/$/g, '');
  if (!login) return complain('Type your GitHub username first.');
  if (!/^[a-z\d][a-z\d-]{0,38}$/i.test(login))
    return complain("That doesn't look like a GitHub username. They only use letters, numbers and dashes.");

  button.disabled = true;
  $('#say').textContent = `Looking up ${login}.`;
  try {
    if (login.toLowerCase() === MINE) return await openMine();
    const data = await publicYear(login);
    if (!data.commits.length) return complain(`${login} has no public commits in 2026.`);
    meet(data);
  } catch (error) {
    complain(WHY[error.message] || WHY.offline);
  } finally {
    button.disabled = false;
  }
}

// my own year is saved, so my private projects can be known without being public
const MINE = 'valerie-ekeigwe';
async function openMine() {
  const data = await fetch('demo/valerie.json').then((r) => r.json());
  meet(data, { demo: true, things: VALERIES_THINGS.map((t) => ({ ...t })) });
}

async function typeTitle() {
  const line = 'git commit -m';
  for (let i = 1; i <= line.length; i++) {
    $('#typed').textContent = line.slice(0, i) + (i < line.length ? '_' : '');
    await wait(55);
  }
}

// where GitHub sends you back to
async function comeBack(from) {
  history.replaceState(null, '', '/');
  if (from === '#signin-failed') complain("The GitHub sign-in didn't finish. Try again.");
  if (from === '#pick-repos') {
    complain("You're signed in. Now choose your private repos on GitHub, then sign in one more time.");
    const link = Object.assign(document.createElement('a'), {
      href: INSTALL,
      textContent: 'Choose repos on GitHub',
      className: 'line',
    });
    $('#say').append(' ', link);
  }
  if (from === '#mine')
    try {
      meet(await privateYear(), { signedIn: true, includePrivate: true });
    } catch (error) {
      complain(WHY[error.message] || WHY.offline);
    }
}

export function openDoor() {
  buildWall();
  typeTitle();
  addEventListener('resize', buildWall);
  $('#door').addEventListener('pointermove', followPointer);
  $('#lookup').addEventListener('submit', lookUp);
  document.fonts.ready.then(() => {
    put($('#spy'), 'front');
    animate($('#spy'), popUp, 650, 'ease-out', 500);
  });
  if (location.hash) comeBack(location.hash);
}
