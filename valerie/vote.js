import { $, $$, animate, slideIn } from '../src/lib/dom.js';
import { play } from '../src/lib/sound.js';
import { many } from '../src/lib/words.js';
import { thing } from '../src/art/draw.js';
import { CLOSES, countVotes } from '../src/data/votes.js';
import { OPEN } from './things.js';

const KEY = 'valerie-vote';
const WHY = {
  slow: 'Too many votes from your wifi at once. Try again in ten minutes.',
  closed: 'Voting is over.',
};
const HOW =
  "Valerie runs this site, so if she kept the votes she could lose a few. They're on Solana, where she can't delete one. Your browser counts them from there.";

// private windows don't keep anything
const remember = (choice) => {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    return;
  }
};
const remembered = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

const nameOf = (id) => OPEN.find((t) => t.id === id)?.name;

async function send(choice) {
  const res = await fetch('/api/vote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ choice }),
  });
  const answer = await res.json();
  if (!res.ok && answer.error !== 'voted') throw new Error(answer.error);
  return { mine: answer.choice, counted: res.ok };
}

export function votePage() {
  let votes = null;
  const over = Date.now() >= CLOSES;
  const pick = ({ id, art, name }) =>
    `<button type="button" data-id="${id}">${thing(art)}<b>${name}</b><span></span></button>`;
  return {
    key: 'vote',
    bg: '#A9D3FF',
    ink: '#14100F',
    html: `
      <h2>Your homework is to finish one.</h2>
      <p class="sub" id="says">You'd pick the easy one, so everyone here is picking for you. Tap the one she has to finish.</p>
      <div class="picks">${OPEN.map(pick).join('')}</div>
      <p class="how">${HOW}</p>`,
    enter(el) {
      const says = $('#says', el);
      const buttons = $$('.picks button', el);
      const show = (mine) => {
        el.classList.toggle('voted', Boolean(mine) || over);
        for (const b of buttons) {
          b.disabled = Boolean(mine) || over;
          b.classList.toggle('mine', b.dataset.id === mine);
          if (votes)
            $('span', b).textContent = votes[b.dataset.id]
              ? many(votes[b.dataset.id], 'vote')
              : 'No votes yet';
        }
      };
      const winner = () => {
        const [id, most] = Object.entries(votes || {}).sort((a, b) => b[1] - a[1])[0] || [];
        if (most) says.textContent = `It's ${nameOf(id)}, with ${many(most, 'vote')}. She's started.`;
      };

      buttons.forEach((b, i) => {
        animate(b, slideIn(0, 40), 300, 'ease-out', 150 + i * 60);
        b.onclick = async () => {
          for (const other of buttons) other.disabled = true;
          says.textContent = 'Writing it down.';
          try {
            const { mine, counted } = await send(b.dataset.id);
            remember(mine);
            if (votes && counted) votes[mine]++;
            play('stamp', 0.7);
            show(mine);
            says.textContent = counted
              ? `You picked ${nameOf(mine)}. She can't take that back. The winner gets finished first, starting January 31.`
              : `You already picked ${nameOf(mine)}.`;
          } catch (error) {
            show(null);
            says.textContent =
              WHY[error.message] || "Solana didn't answer, so your vote didn't go through. Try again.";
          }
        };
      });

      show(remembered());
      countVotes()
        .then((counted) => {
          votes = counted;
          show(remembered());
          if (over) winner();
        })
        .catch(() => {});
    },
  };
}
