import { $, $$, SPRING, animate, countUp, slideIn } from '../src/lib/dom.js';
import { pull, reel } from './changes.js';
import { projector, telly } from './props.js';
import { SCREEN } from './taste.js';

const DARK = '#14100F';
const fade = [{ opacity: 0 }, { opacity: 1 }];
const COLORS = ['#F4502F', '#7A3FC4', '#12946B', '#FFC24A'];

export function movies() {
  const night = {
    key: 'night',
    bg: '#0D0A0C',
    ink: '#FFE9E2',
    via: { mixtape: reel, any: pull },
    html: `<i class="light" aria-hidden="true"></i>${projector}<h2>So you were busy at night.</h2>`,
    enter(el) {
      const flicker = [0, 1, 0.2, 1, 0.6, 1].map((opacity) => ({ opacity }));
      animate($('.light', el), flicker, 620, 'steps(6)', 350);
      animate($('h2', el), fade, 200, 'ease-out', 1000);
    },
  };

  const films = {
    key: 'films',
    bg: '#F4502F',
    ink: DARK,
    html: `
      <h2>You had time to go on dates.</h2>
      <ul class="stubs">${SCREEN.films.map(([name, date]) => `<li><b>${name}</b><span>${date}</span><em>Admit one</em></li>`).join('')}</ul>
      <p class="sub back">You sat still for two hours. I have it in writing.</p>`,
    enter(el) {
      $$('.stubs li', el).forEach((li, i) =>
        animate(
          li,
          [{ transform: 'translateY(70vh) rotate(30deg)' }, { transform: 'none' }],
          480,
          SPRING,
          200 + i * 170,
        ),
      );
      animate($('.back', el), fade, 260, 'ease-out', 1500);
    },
  };

  const { show, episodes } = SCREEN.binge;
  const binge = {
    key: 'binge',
    bg: '#16255E',
    ink: '#FFE9E2',
    html: `
      <div class="side">
        <h2>You told ${show} "one more episode."</h2>
        <p class="num" data-count="${episodes}">${episodes}</p>
        <p class="after">episodes later</p>
        <p class="sub back">You have never told a repo "one more commit."</p>
      </div>
      <div class="prop">${telly('#F4502F')}</div>`,
    enter(el) {
      countUp(el);
      animate($('.back', el), fade, 260, 'ease-out', 1400);
    },
  };

  const shows = {
    key: 'shows',
    bg: '#A9D3FF',
    ink: DARK,
    html: `
      <h2>So you do finish things. You finish shows.</h2>
      <ul class="tellies">${SCREEN.shows.map(([name, seen], i) => `<li>${telly(COLORS[i])}<b>${name}</b><span>${seen}</span></li>`).join('')}</ul>
      <p class="score"><span>Shows finished <b>${SCREEN.shows.length}</b></span><span>Projects finished <b>0</b></span></p>`,
    enter(el) {
      $$('.tellies li', el).forEach((li, i) => animate(li, slideIn(0, 60), 320, SPRING, 200 + i * 130));
      animate($('.score', el), fade, 200, 'ease-out', 1200);
    },
  };

  return [night, films, binge, shows];
}
