import { $, $$, animate, popUp, wait } from '../lib/dom.js';
import { put } from '../art/draw.js';
import { privateYear, publicYear } from '../data/github.js';
import { VALERIES_ALIBI, VALERIES_LINKEDIN, VALERIES_THINGS, state } from '../state.js';
import { ask } from './ask.js';
import { go } from './travel.js';
import { startWaiting } from './waiting.js';

const TRAIL = ['#FF9DBB', '#FFB38A', '#FFE9E2', '#D93C1C'];
const WHY = {
  missing: "I can't find anyone on GitHub with that name.",
  busy: 'Too many people are looking right now. Try again in a minute.',
  offline: "GitHub didn't answer. Try again in a minute.",
  signin: 'Your sign-in expired. Try again.',
};

const SIGN_IN = {
  '#signin-failed': "The GitHub sign-in didn't finish. Try again.",
  '#promise-failed': "Solana didn't answer, so your promise wasn't saved. Try again.",
  '#not-you': 'You signed in as someone else. You can only make promises for your own account.',
  '#signin-off': "GitHub sign-in isn't ready yet. You can still type a username.",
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
  const shake = [0, -9, 9, -6, 4, 0].map((x) => ({ transform: `translateX(${x}px)` }));
  animate($('#lookup'), shake, 300);
}

function meet(data, more) {
  Object.assign(state, { data, demo: false, signedIn: false, things: [], alibi: null, linkedin: null }, more);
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

  if (login.toLowerCase() === MINE) return openMine();
  button.disabled = true;
  await read(login, () => publicYear(login), `${login} has no public commits in 2026.`);
  button.disabled = false;
}

// shows the waiting screen for as long as GitHub takes, and a moment at least so it never blinks
async function read(login, getYear, empty) {
  const arrived = login ? go('wait') : null;
  const stop = startWaiting(login);
  let problem;
  try {
    const [data] = await Promise.all([getYear(), arrived, wait(1500)]);
    if (data.commits.length) return meet(data, { signedIn: !login });
    problem = empty;
  } catch (error) {
    problem = WHY[error.message] || WHY.offline;
  } finally {
    stop();
  }
  await arrived;
  await go('door');
  complain(problem);
}

// my own year is saved, so my private projects can be known without being public
const MINE = 'valerie-ekeigwe';
async function openMine() {
  const data = await fetch('demo/valerie.json').then((r) => r.json());
  meet(data, {
    demo: true,
    alibi: VALERIES_ALIBI,
    linkedin: VALERIES_LINKEDIN,
    things: VALERIES_THINGS.map((t) => ({ ...t })),
  });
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
  if (SIGN_IN[from]) return complain(SIGN_IN[from]);
  if (from === '#mine') await read(null, privateYear, 'You have no commits in 2026.');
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
