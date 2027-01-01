import { $, $$, animate, slideIn } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { copyButton } from '../../lib/copy.js';
import { esc, many, number } from '../../lib/words.js';
import { figure } from '../../art/draw.js';
import { packPromise } from '../../data/promises.js';
import { kept, state } from '../../state.js';

const CIRCLE = `
  <svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="#14100F" stroke-width="5">
    <circle cx="20" cy="20" r="16"></circle>
    <circle class="open" cx="20" cy="20" r="2.5"></circle>
    <path class="done" d="M11 20 L18 28 L31 12"></path>
  </svg>`;

// worst habits first, three at most
function findIssues(year) {
  const [text, count] = year.message || ['', 0];
  const unfinished = kept().find((t) => t.stage === 1);
  const all = [
    year.gap.days > 21 && [
      'gap',
      'You disappear for months',
      `Your longest gap was ${year.gap.days} days. Try to stay under 14.`,
    ],
    year.active.length < 60 && [
      'weekly',
      'You only show up sometimes',
      `You committed on ${many(year.active.length, 'day')} last year. Try once a week.`,
    ],
    year.hidden && [
      'open',
      'You hide your best work',
      `You have ${many(year.hidden, 'private repo')}. Make one public.`,
    ],
    unfinished && ['finish', `${esc(unfinished.name)} isn't finished`, 'Finish it this year.'],
    count > 2 && [
      'words',
      `You keep writing "${esc(text.slice(0, 24))}"`,
      `You used it ${number(count)} times. Say what you changed.`,
    ],
    year.night && [
      'night',
      'You commit after midnight',
      `You did it ${many(year.night, 'time')} last year. Go to bed.`,
    ],
  ].filter(Boolean);
  return all.length ? all.slice(0, 3) : [['rest', "I couldn't find any issues", 'Take a day off.']];
}

const WHY = {
  slow: "That's a lot of promises. Try again in ten minutes.",
  'not-you': "You're signed in as someone else, and you can't make promises for them.",
  solana: "Solana didn't answer, so nothing was saved. Try again.",
};

async function lockIn(ids) {
  const as = state.data.login;
  const res = await fetch('/api/promise', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ as, ids }),
  });
  if (res.ok) return res.json();
  const { error } = await res.json().catch(() => ({}));
  if (error === 'signin') {
    location.href = `/api/login?promise=${ids}&as=${as}`;
    return new Promise(() => {});
  }
  throw new Error(error);
}

export function issues(year) {
  const found = findIssues(year);
  const row = ([id, title, detail]) =>
    `<button type="button" data-id="${id}" aria-pressed="false">${CIRCLE}<span><b>${title}</b>${detail}</span></button>`;
  return {
    key: 'issues',
    bg: '#FF9DBB',
    ink: '#14100F',
    html: `
      <h2>You have ${many(found.length, 'open issue')}.</h2>
      <p class="sub">Tap the ones you'll close in 2027.</p>
      <div class="iss">${found.map(row).join('')}</div>
      <div class="seal">
        <button type="button" class="act" disabled>Make it official</button>
        <p role="status">You sign in with GitHub so nobody can promise for you. Then it's saved on Solana with today's date, and nobody can change it, including you.</p>
      </div>
      <div class="fig wide-only">${figure('front')}</div>`,
    enter(el) {
      const rows = $$('.iss button', el);
      const seal = $('.seal .act', el);
      const note = $('.seal p', el);
      const chosen = () => rows.filter((b) => b.ariaPressed === 'true').map((b) => b.dataset.id);

      rows.forEach((b, i) => {
        animate(b, slideIn(0, 40), 300, 'ease-out', 150 + i * 110);
        b.onclick = () => {
          b.ariaPressed = b.ariaPressed !== 'true';
          seal.disabled = !chosen().length;
        };
      });

      seal.onclick = async () => {
        seal.disabled = true;
        for (const b of rows) b.disabled = true;
        note.textContent = 'Saving your promise.';
        try {
          const promise = await lockIn(chosen());
          play('stamp', 0.7);
          const link = new URL(`promise.html#${packPromise(promise)}`, location.href).href;
          seal.replaceWith(copyButton(link));
          note.textContent =
            "It's official. Send this link to a friend and they can sign as your witness. Open it again in March to see how you're doing.";
        } catch (error) {
          for (const b of rows) b.disabled = false;
          seal.disabled = false;
          note.textContent = WHY[error.message] || WHY.solana;
        }
      };
    },
  };
}
