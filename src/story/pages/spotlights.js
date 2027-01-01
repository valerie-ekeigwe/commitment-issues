import { $$, animate, later, slideIn } from '../../lib/dom.js';
import { play } from '../../lib/sound.js';
import { projectView } from '../project.js';

const COLORS = ['#A9D3FF', '#FF9DBB', '#5CC7A3'];

const best = (list, score) => [...list].sort((a, b) => score(b) - score(a))[0];

// up to three projects, each for a different reason
function pick(year) {
  const left = new Set(year.projects.filter((p) => p.commits.length > 1));
  const picks = [];
  const take = (label, p) => {
    if (!p || !left.delete(p)) return;
    picks.push({ label, p });
  };
  take('You made the most commits to', year.top);
  if (year.added)
    take(
      'You wrote the most code for',
      best(left, (p) => p.added),
    );
  take(
    "You couldn't leave this alone",
    best(
      [...left].filter((p) => p.isNew),
      (p) => p.commits.length,
    ),
  );
  return picks;
}

export const spotlights = (year) =>
  pick(year).map(({ label, p }, i) => ({
    key: 'spotlight',
    bg: COLORS[i],
    ink: '#14100F',
    name: p.name,
    html: projectView(p, label),
    enter(el) {
      $$('.gl li', el).forEach((li, n) => {
        animate(li, slideIn(60, 0), 240, 'ease-out', 200 + n * 60);
        if (n % 2) later(() => play('click', 0.35, 0.9 + n * 0.03), 220 + n * 60);
      });
      $$('.pt li', el).forEach((li, n) => animate(li, slideIn(0, 24), 280, 'ease-out', 350 + n * 120));
    },
  }));
