import { $$ } from '../lib/dom.js';
import { ART, OBJS } from './characters.js';

export const figure = (name) => `<svg data-fit aria-hidden="true"><g>${ART[name]}</g></svg>`;

export const thing = (name) =>
  `<svg viewBox="0 0 200 200" aria-hidden="true"><g stroke="#14100F" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${OBJS[name]}</g></svg>`;

// crop each drawing to its own edges
export function fit(root) {
  for (const svg of $$('svg[data-fit]', root)) {
    const b = svg.firstElementChild.getBBox();
    if (b.width) svg.setAttribute('viewBox', `${b.x - 4} ${b.y - 4} ${b.width + 8} ${b.height + 8}`);
  }
}

export function put(el, name) {
  el.innerHTML = figure(name);
  fit(el);
}
