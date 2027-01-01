import { $$, SPRING, animate } from '../../lib/dom.js';
import { esc } from '../../lib/words.js';
import { typeOnPaper } from '../../data/dating.js';

const YES = '<path d="M6 21 L16 31 L35 8"></path>';
const NO = '<path d="M8 8 L32 32 M32 8 L8 32"></path>';

const VERDICT = [
  'Not even close.',
  'Not even close.',
  'Close enough.',
  'Nearly.',
  'You got exactly what you wanted.',
];

export function type(year) {
  const t = typeOnPaper(year);
  if (!t) return null;
  const line = ([text, yes]) => `
    <li><svg viewBox="0 0 40 40" aria-label="${yes ? 'yes' : 'no'}" class="${yes ? 'yes' : 'no'}">${yes ? YES : NO}</svg>${esc(text)}</li>`;
  return {
    key: 'type',
    bg: '#5CC7A3',
    ink: '#14100F',
    html: `
      <div class="note">
        <h2>Your type on paper</h2>
        <ul>${t.list.map(line).join('')}</ul>
      </div>
      <div class="truth">
        <h2>Then you spent the year with ${esc(t.name)}.</h2>
        <p class="sub">That's ${t.score} out of 4. ${VERDICT[t.score]}</p>
      </div>`,
    enter(el) {
      $$('.note svg', el).forEach((s, i) =>
        animate(
          s,
          [
            { transform: 'scale(2.6)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          220,
          'ease-in',
          1300 + i * 240,
        ),
      );
      $$('.truth > *', el).forEach((e, i) =>
        animate(
          e,
          [
            { transform: 'translateY(40px)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          320,
          SPRING,
          i ? 2400 : 800,
        ),
      );
    },
  };
}
