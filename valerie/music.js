import { $, $$, SPRING, animate, slideIn } from '../src/lib/dom.js';
import { play } from '../src/lib/sound.js';
import { pull, squash } from './changes.js';
import { cassette, therapist } from './props.js';
import { MUSIC } from './taste.js';

const DARK = '#14100F';
const CREAM = '#FFE9E2';
const COLORS = ['#F4502F', '#FFC24A', '#FF9DBB', '#A9D3FF', '#7A3FC4', '#5CC7A3'];

const pop = [{ transform: 'scale(0) rotate(30deg)' }, { transform: 'none' }];
const fade = [{ opacity: 0 }, { opacity: 1 }];
const boing = (el) =>
  animate(el, [{ transform: 'none' }, { transform: 'scale(1.08,.9)' }, { transform: 'none' }], 300, SPRING);
const lastly = (el, ms = 1100) => $$('.back', el).forEach((b) => animate(b, fade, 260, 'ease-out', ms));

export function music() {
  const m = MUSIC;

  const tape = {
    key: 'tape',
    bg: '#F4502F',
    ink: DARK,
    via: { quiet: squash, any: pull },
    html: `
      <div class="beat" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--n:${[3, 5, 4, 7, 6, 8, 5, 7, 4, 6, 8, 7, 5, 6, 4, 7, 5, 3][i]};--d:${(i * 137) % 600}ms"></i>`).join('')}</div>
      <button type="button" class="him" aria-label="Poke the cassette">${cassette('#FFC24A', 'June to November')}</button>`,
    enter(el) {
      $('.him', el).onclick = (e) => {
        play('button', 0.6);
        boing(e.currentTarget);
      };
    },
  };

  const longest = {
    key: 'longest',
    bg: '#F4502F',
    ink: DARK,
    html: `
      <div class="side">
        <h2>Your longest relationship was with</h2>
        <p class="huge">${m.artist}</p>
        <p class="sub back">${m.minutes} minutes together. GitHub got 16 days.</p>
      </div>
      <div class="prop">${cassette()}</div>`,
    enter(el) {
      animate($('.huge', el), slideIn(-80, 0), 340, 'ease-out', 500);
      animate($('.prop', el), pop, 420, SPRING, 200);
      lastly(el);
    },
  };

  const PLAYS = [2, 2, 4, 2, 20, 60, 84, 100, 92, 70, 34, 5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2];
  const situation = {
    key: 'situation',
    bg: '#FF9DBB',
    ink: DARK,
    html: `
      <h2>You played ${m.fling.song} ${m.fling.plays} times in two weeks.</h2>
      <p class="sub back">Then you never called again.</p>
      <div class="plays" aria-hidden="true">${PLAYS.map((n) => `<i style="height:${n}%" class="${n > 30 ? 'hot' : ''}"></i>`).join('')}</div>`,
    enter(el) {
      const grow = [{ transform: 'scaleY(0)' }, { transform: 'none' }];
      $$('.plays i', el).forEach((i, n) => animate(i, grow, 300, SPRING, 150 + n * 55));
      lastly(el, 1700);
    },
  };

  const toxic = {
    key: 'toxic',
    bg: '#650D28',
    ink: CREAM,
    html: `
      <div class="side">
        <h2>You always go back to ${m.toxic.song}.</h2>
        <p class="sub back">You skipped it in ${m.toxic.left}. You were back by ${m.toxic.back}. Nobody asked you to.</p>
      </div>
      <div class="stack">${COLORS.map((c, i) => `<div style="--i:${i}">${cassette(c)}</div>`).join('')}</div>`,
    enter(el) {
      $$('.stack div', el).forEach((d, i) => animate(d, slideIn(300, -40), 320, 'ease-out', 200 + i * 190));
      lastly(el, 1500);
    },
  };

  const twoam = {
    key: 'twoam',
    bg: '#1E1B33',
    ink: CREAM,
    html: `
      <div class="side">
        <h2>Who were you playing at ${m.late.time}?</h2>
        <p class="sub back">${m.late.song}. I'm writing that down as a cry for help.</p>
      </div>
      <i class="moonlight" aria-hidden="true"></i>
      <div class="prop">${cassette('#3A52EE')}</div>`,
    enter(el) {
      animate($('.moonlight', el), slideIn(0, 200), 900, 'ease-out');
      lastly(el);
    },
  };

  const genre = {
    key: 'genre',
    bg: '#12946B',
    ink: CREAM,
    html: `
      <div class="side">
        <h2>You have a type.</h2>
        <p class="sub">${m.genres.join(', ')} and anything with a beat drop.</p>
      </div>
      <div class="profile">
        <div>${cassette('#F4502F')}</div>
        <b>${m.genres[0]}, 26</b>
        <p>Leaves before the bridge</p><p>Here for the bassline</p><p>Plays it on speaker</p>
      </div>`,
    enter: (el) =>
      animate(
        $('.profile', el),
        [{ transform: 'translateY(110%) rotate(14deg)' }, { transform: 'rotate(3deg)' }],
        460,
        SPRING,
        200,
      ),
  };

  const skips = {
    key: 'skips',
    bg: '#FFC24A',
    ink: DARK,
    html: `
      <h2>You skip songs before the chorus.</h2>
      <p class="huge now">${m.skipped[0]}</p>
      <button type="button" class="act">Skip</button>
      <p class="sub" aria-live="polite">Go on. You know you want to.</p>`,
    enter(el) {
      let n = 0;
      const now = $('.now', el);
      const SAYS = [
        'They were still talking.',
        'That one had a key change coming.',
        'You did not even blink.',
        "You don't let anybody finish their sentence.",
      ];
      $('.act', el).onclick = () => {
        n++;
        play('button', 0.5);
        now.textContent = m.skipped[n % m.skipped.length];
        animate(now, slideIn(160, 0), 180);
        $('.sub', el).textContent = SAYS[Math.min(n, SAYS.length) - 1];
      };
    },
  };

  const triangle = {
    key: 'triangle',
    bg: '#3A52EE',
    ink: CREAM,
    html: `
      <h2>You were seeing three artists at the same time.</h2>
      <p class="sub" aria-live="polite">Tap one. See what happens.</p>
      <div class="three">${m.artists.map((a, i) => `<button type="button">${cassette(COLORS[i])}<b>${a}</b></button>`).join('')}</div>`,
    enter(el) {
      const all = $$('.three button', el);
      all.forEach((b, i) => {
        animate(b, pop, 380, SPRING, 200 + i * 140);
        b.onclick = () => {
          const other = m.artists[(i + 1) % 3];
          for (const o of all) o.classList.toggle('jealous', o !== b);
          play('button', 0.6);
          boing(b);
          $('.sub', el).textContent = `${other} saw that.`;
        };
      });
    },
  };

  const soft = {
    key: 'soft',
    bg: '#FFB38A',
    ink: DARK,
    html: `
      <div class="side">
        <h2>You soft launched ${m.launch.artist} in ${m.launch.month}.</h2>
        <p class="sub back">One song on a Tuesday. By Friday you knew the whole album.</p>
      </div>
      <div class="handset"><div>${cassette('#7A3FC4')}</div><p>now playing</p><b>${m.launch.song}</b></div>`,
    enter(el) {
      animate(
        $('.handset', el),
        [{ transform: 'translateY(110%)' }, { transform: 'none' }],
        460,
        SPRING,
        150,
      );
      lastly(el);
    },
  };

  const repeat = {
    key: 'repeat',
    bg: DARK,
    ink: CREAM,
    html: `
      <div class="side">
        <h2><span class="count">${m.repeat.plays}</span> times in one day.</h2>
        <p class="sub" aria-live="polite">${m.repeat.song}, on ${m.repeat.date}. I'm a professional and I don't have a word for that.</p>
        <button type="button" class="act">Play it again</button>
      </div>
      <div class="rings" aria-hidden="true">${[0, 1, 2, 3, 4].map((i) => `<i style="--i:${i};color:${COLORS[[0, 2, 1, 5, 3][i]]}"></i>`).join('')}</div>`,
    enter(el) {
      let plays = m.repeat.plays;
      $$('.rings i', el).forEach((r, i) =>
        animate(r, [{ transform: 'scale(0)' }, { transform: 'none' }], 420, SPRING, i * 110),
      );
      $('.act', el).onclick = () => {
        $('.count', el).textContent = ++plays;
        $('.sub', el).textContent =
          plays > m.repeat.plays + 3 ? "I'm going to need a bigger notepad." : 'Of course you did.';
        play('button', 0.5);
        $$('.rings i', el).forEach((r, i) =>
          animate(
            r,
            [{ transform: 'none' }, { transform: 'scale(1.1)' }, { transform: 'none' }],
            300,
            'ease-out',
            i * 45,
          ),
        );
      };
    },
  };

  const breakup = {
    key: 'breakup',
    bg: '#7A3FC4',
    ink: CREAM,
    html: `
      <div class="side">
        <h2>June 12. You left ASHA.</h2>
        <p class="sub back">Then you put on ${m.breakup} and GitHub never heard from you again.</p>
      </div>
      <svg class="broken" viewBox="0 0 220 220" aria-hidden="true"><g fill="#F4502F" stroke="${DARK}" stroke-width="5" stroke-linejoin="round">
        <path class="l" d="M108 212 C30 140 -10 84 24 34 C52 -4 96 20 110 52 L88 96 L126 124 L96 164 Z"/>
        <path class="r" d="M108 212 L96 164 L126 124 L88 96 L110 52 C122 18 168 -6 196 34 C232 88 186 142 108 212 Z"/></g></svg>`,
    enter(el) {
      animate(
        $('.broken .l', el),
        [{ transform: 'translateX(12px)' }, { transform: 'none' }],
        300,
        'ease-in',
        900,
      );
      animate(
        $('.broken .r', el),
        [{ transform: 'translateX(-12px)' }, { transform: 'none' }],
        300,
        'ease-in',
        900,
      );
      lastly(el);
    },
  };

  const clingy = {
    key: 'clingy',
    bg: '#F4502F',
    ink: DARK,
    html: `
      <div class="cov">
        <div>
          <p class="label">With music, your attachment style is</p>
          <p class="huge">${m.style}</p>
          <p class="sub back">So you can do it. You just had to like the person.</p>
        </div>
        <div class="fig">${therapist}</div>
      </div>`,
    enter(el) {
      animate(
        $('.huge', el),
        [
          { transform: 'scale(1.4)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        280,
        'ease-in',
        500,
      );
      lastly(el, 1500);
    },
  };

  const mixtape = {
    key: 'mixtape',
    bg: CREAM,
    ink: DARK,
    html: `
      <div class="prop">${cassette('#F4502F', 'for GitHub')}</div>
      <div class="tracks">
        <h2>The mixtape you owe GitHub</h2>
        <ol>${[...m.mixtape, "Sorry I've Been Busy (159 Day Version)"].map((t) => `<li>${t}</li>`).join('')}</ol>
      </div>`,
    enter: (el) =>
      $$('.tracks li', el).forEach((li, i) => animate(li, slideIn(40, 0), 260, 'ease-out', 250 + i * 160)),
  };

  return [
    tape,
    longest,
    situation,
    toxic,
    twoam,
    genre,
    skips,
    triangle,
    soft,
    repeat,
    breakup,
    clingy,
    mixtape,
  ];
}
