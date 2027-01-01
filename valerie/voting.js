import { CLOSES, countVotes } from '../src/data/votes.js';

const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const KEY = 'valerie-vote';
const WHY = {
  slow: 'Too many votes from your wifi at once. Try again in ten minutes.',
  solana: "Solana didn't answer, so your vote didn't go through. Try again.",
  closed: 'Voting is over.',
};

let votes = null;

const remember = (choice) => {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // private windows
  }
};
const remembered = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

const mark = (n) => {
  const sticks = [6, 15, 24, 33].slice(0, n).map((x) => `M${x} 4 L${x - 1} 26`);
  if (n === 5) sticks.push('M1 21 L39 8');
  return `<svg viewBox="0 0 40 30" aria-hidden="true"><path d="${sticks.join(' ')}" fill="none" stroke="#2A1620" stroke-width="3.6" stroke-linecap="round"/></svg>`;
};

// marks until there are too many to draw
function tally(n) {
  if (!n) return 'No votes yet';
  const text = n === 1 ? '1 vote' : `${n.toLocaleString('en')} votes`;
  if (n > 25) return text;
  const fives = Math.floor(n / 5);
  return mark(5).repeat(fives) + (n % 5 ? mark(n % 5) : '') + `<span>${text}</span>`;
}

const title = (id) => $(`[data-id="${id}"] h3`).textContent;

function show(mine) {
  for (const slip of $$('#slips li')) {
    if (votes) $('.tally', slip).innerHTML = tally(votes[slip.dataset.id]);
    slip.classList.toggle('mine', slip.dataset.id === mine);
  }
  $('#slips').classList.toggle('voted', Boolean(mine) || Date.now() >= CLOSES);
}

function announce() {
  const [id, most] = Object.entries(votes || {}).sort((a, b) => b[1] - a[1])[0] || [];
  if (most)
    $('#vote-says').textContent =
      `It's ${title(id)}. ${most} of you said so, and it's on Solana, so I'm starting.`;
}

async function vote(e) {
  const choice = e.target.closest('li')?.dataset.id;
  if (!e.target.matches('button') || !choice) return;
  const buttons = $$('#slips button');
  for (const b of buttons) b.disabled = true;
  e.target.textContent = 'Writing it down...';
  try {
    const res = await fetch('/api/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ choice }),
    });
    const answer = await res.json();
    if (!res.ok && answer.error !== 'voted') throw new Error(answer.error);
    remember(answer.choice);
    if (votes && res.ok) votes[choice]++;
    show(answer.choice);
    $('#vote-says').textContent = res.ok
      ? `You picked ${title(choice)}. It's on Solana now and I can't take it back.`
      : `You already picked ${title(answer.choice)}.`;
  } catch (error) {
    $('.tally', e.target.closest('li')).textContent = WHY[error.message] || WHY.solana;
    e.target.textContent = 'Commit to this one';
    for (const b of buttons) b.disabled = false;
  }
}

export async function openVoting() {
  $('#slips').addEventListener('click', vote);
  show(remembered());
  votes = await countVotes().catch(() => null);
  show(remembered());
  if (Date.now() >= CLOSES) announce();
}
