import { $, animate, isTall } from '../lib/dom.js';
import { play } from '../lib/sound.js';
import { clock, day, esc, many, number, scatter } from '../lib/words.js';
import { state } from '../state.js';

const row = (c, i, hasLines) => {
  const blackout = `<s style="padding-right:calc(var(--u)*${(3 + scatter(i) * 12).toFixed(1)})">private</s>`;
  const size = hasLines ? `<i>+${number(c.added)}</i><u>-${number(c.deleted)}</u>` : `<i>${clock(c.at)}</i>`;
  return `<li><span>${day(c.at, 'short')}</span><b>${c.message ? esc(c.message) : blackout}</b>${size}</li>`;
};

const topLanguages = (langs) =>
  Object.entries(langs)
    .filter(([name]) => !/CSS|HTML/.test(name))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([name]) => esc(name))
    .join(' and ');

export function projectView(p, label) {
  const total = p.commits.length;
  const shown = p.commits.slice(isTall() ? -7 : -11).reverse();
  const langs = topLanguages(p.langs);
  const privacy = state.demo
    ? 'This repo is private, so its commit messages are hidden.'
    : 'This repo is private. Only you can see this page.';
  return `
    <div class="pj">
      <div class="pl">
        <p>${label}</p>
        <h2>${esc(p.name)}</h2>
        <p class="ab">${esc(p.about)}</p>
        ${p.parts.length ? `<ul class="pt">${p.parts.map((t) => `<li><b>+</b>${esc(t)}</li>`).join('')}</ul>` : ''}
        <p>${many(total, 'commit')}${langs ? ` in ${langs}` : ''}
        ${p.added ? `<br><b>+${number(p.added)} -${number(p.deleted)}</b>` : ''}</p>
        ${p.private ? `<p class="hush">${privacy}</p>` : ''}
      </div>
      <ol class="gl">
        ${shown.map((c, i) => row(c, i, p.added)).join('')}
        ${total > shown.length ? `<li><span></span><b>and ${total - shown.length} more</b></li>` : ''}
      </ol>
    </div>`;
}

let cameFrom;
export function closeDetail() {
  const panel = $('#detail');
  if (panel.hidden) return;
  panel.hidden = true;
  cameFrom?.focus();
}

export function openDetail(p, button) {
  const panel = $('#detail');
  cameFrom = button;
  panel.hidden = false;
  panel.innerHTML = `<button type="button">Close</button>${projectView(p, `First commit ${day(p.commits[0].at)}`)}`;
  play('whoosh', 0.5, 1.3);
  animate(
    panel,
    [{ transform: 'translateY(100%)' }, { transform: 'none' }],
    280,
    'cubic-bezier(.2,1.1,.4,1)',
  );
  $('button', panel).addEventListener('click', closeDetail);
  $('button', panel).focus();
}
