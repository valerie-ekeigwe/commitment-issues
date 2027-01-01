import { $ } from '../lib/dom.js';
import { play } from '../lib/sound.js';
import { esc } from '../lib/words.js';
import { STAGES, state } from '../state.js';

const LIMIT = 8;

export function showThings() {
  $('#things').innerHTML = state.things
    .map(
      (t, i) => `
      <li class="${t.skip ? 'off' : ''}">
        <button type="button" data-do="skip" data-i="${i}" aria-pressed="${!t.skip}"><b>${esc(t.name)}</b></button>
        <button type="button" data-do="stage" data-i="${i}" class="stage" aria-label="${esc(t.name)} status: ${STAGES[t.stage]}">${STAGES[t.stage]}</button>
      </li>`,
    )
    .join('');
}

function change(e) {
  const button = e.target.closest('button');
  if (!button) return;
  const { do: what, i } = button.dataset;
  const thing = state.things[i];
  if (what === 'skip') thing.skip = !thing.skip;
  else thing.stage = (thing.stage + 1) % STAGES.length;
  play('click', 0.6, 1 + thing.stage * 0.1);
  showThings();
  $(`[data-do="${what}"][data-i="${i}"]`).focus();
}

function add(e) {
  e.preventDefault();
  const box = $('#new-thing');
  const name = box.value.trim();
  if (!name) return;
  box.value = '';
  if (state.things.length >= LIMIT) {
    box.placeholder = 'You can add up to eight';
    return;
  }
  state.things.push({ name, art: 'box', stage: 1 });
  showThings();
  play('pop');
}

export function wireExtra() {
  $('#things').addEventListener('click', change);
  $('#add').addEventListener('submit', add);
}
