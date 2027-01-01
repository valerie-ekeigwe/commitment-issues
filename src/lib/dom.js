export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isTall = () => innerWidth <= innerHeight;

export const wait = (ms) => new Promise((done) => setTimeout(done, calm ? 0 : ms));
export const later = (run, ms) => setTimeout(run, calm ? 0 : ms);

// pages that arrive through a transition are already in place
let landed = false;
export function asLanded(yes, run) {
  landed = yes;
  const result = run();
  landed = false;
  return result;
}

export function animate(el, frames, ms, easing = 'ease-out', delay = 0) {
  if (landed) return Promise.resolve();
  return el
    .animate(frames, { duration: calm ? 1 : ms, easing, delay: calm ? 0 : delay, fill: 'backwards' })
    .finished.catch(() => {});
}

export const SPRING = 'cubic-bezier(.3,1.3,.5,1)';
export const popUp = [{ translate: '0 110%' }, { translate: '0 -4%', offset: 0.7 }, { translate: '0 0' }];
export const slideIn = (x, y) => [
  { opacity: 0, transform: `translate(${x}px,${y}px)` },
  { opacity: 1, transform: 'none' },
];

export function countUp(root) {
  if (calm) return;
  for (const el of $$('[data-count]', root)) {
    const end = +el.dataset.count;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1100);
      el.textContent = (el.dataset.sign || '') + Math.round(end * (1 - (1 - t) ** 3)).toLocaleString('en-CA');
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
