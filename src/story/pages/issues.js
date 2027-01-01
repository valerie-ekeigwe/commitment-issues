import { $, $$, animate, slideIn } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { esc, many } from '../../lib/words.js';
import { figure } from '../../art/draw.js';
import { explorer } from '../../data/chain.js';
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
      `You used it ${count} times. Say what you changed.`,
    ],
    year.night && [
      'night',
      'You commit after midnight',
      `You did it ${year.night} times last year. Go to bed.`,
    ],
  ].filter(Boolean);
  return all.length ? all.slice(0, 3) : [['rest', "I couldn't find any issues", 'Take a day off.']];
}

async function lockIn(ids) {
  const res = await fetch('/api/promise', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login: state.data.login, ids }),
  });
  if (!res.ok) throw new Error(res.status === 429 ? 'slow' : 'solana');
  return res.json();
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
        <p role="status">This saves your promise on Solana with today's date. Nobody can edit or delete it after that, including you.</p>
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
          play(b.ariaPressed === 'true' ? `c${i}` : 'click');
          seal.disabled = !chosen().length;
        };
      });

      seal.onclick = async () => {
        seal.disabled = true;
        for (const b of rows) b.disabled = true;
        note.textContent = 'Saving your promise to Solana.';
        try {
          const promise = await lockIn(chosen());
          play('c2');
          play('thud', 0.8);
          seal.textContent = 'Saved';
          note.innerHTML = `Keep <a href="promise.html#${packPromise(promise)}">this link</a> so you can check how you're doing later. You can also <a href="${explorer(promise.signature)}" target="_blank" rel="noopener">see it on Solana</a>.`;
        } catch (error) {
          for (const b of rows) b.disabled = false;
          seal.disabled = false;
          note.textContent =
            error.message === 'slow'
              ? "That's a lot of promises. Try again in ten minutes."
              : "Solana didn't answer, so nothing was saved. Try again.";
        }
      };
    },
  };
}
