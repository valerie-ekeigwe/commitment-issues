import { $, $$, SPRING, animate, slideIn } from '../src/lib/dom.js';
import { play } from '../src/lib/sound.js';
import { pull, squash } from './changes.js';
import { cassette, therapist } from './props.js';
import { notes } from './notes.js';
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
      <button type="button" class="him" aria-label="Poke the cassette">${cassette('#FFC24A', 'Valerie, 2026')}</button>`,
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
        <p class="huge">${m.artist.name}</p>
        <p class="sub back">${m.artist.minutes} minutes. That's under six hours, in a whole year. Nobody got closer than that.</p>
      </div>
      <div class="prop">${cassette()}</div>`,
    enter(el) {
      animate($('.huge', el), slideIn(-80, 0), 340, 'ease-out', 500);
      animate($('.prop', el), pop, 420, SPRING, 200);
      lastly(el);
    },
  };

  const rebound = {
    key: 'rebound',
    bg: '#A9D3FF',
    ink: DARK,
    html: `
      <div class="side">
        <h2>Last year it was ${m.ex.name}.</h2>
        <p class="sub back">${m.ex.minutes} minutes. This year he isn't even in your top four. You didn't say anything. He had to find out from Replay.</p>
      </div>
      <div class="prop old">${cassette('#8F87A8', m.ex.name)}</div>
      <div class="prop new">${cassette('#F4502F', m.artist.name)}</div>`,
    enter(el) {
      animate($('.old', el), [{ transform: 'none' }, {}], 420, 'ease-in', 900);
      animate($('.new', el), slideIn(600, 0), 380, 'ease-out', 850);
      lastly(el, 1500);
    },
  };

  const situation = {
    key: 'situation',
    bg: '#FF9DBB',
    ink: DARK,
    html: `
      <h2>You played ${m.fling.song} ${m.fling.plays} times in August.</h2>
      <p class="sub back">In September you ghosted it.</p>
      <div class="plays" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i class="${i < m.fling.plays ? 'hot' : ''}"></i>`).join('')}</div>`,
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
        <h2>You always go back to ${m.toxic}.</h2>
        <p class="sub back">Nine plays in July, six in August. Then it got to be, well, too much. You left in September and came back in October.</p>
      </div>
      <div class="stack">${COLORS.map((c, i) => `<div style="--i:${i}">${cassette(c)}</div>`).join('')}</div>`,
    enter(el) {
      $$('.stack div', el).forEach((d, i) => animate(d, slideIn(300, -40), 320, 'ease-out', 200 + i * 190));
      lastly(el, 1500);
    },
  };

  const heartbreak = {
    key: 'heartbreak',
    bg: '#1E1B33',
    ink: CREAM,
    html: `
      <div class="side">
        <h2>You put on a station called Heartbreak.</h2>
        <p class="sub back">You lasted 12 minutes. Even your breakdown had commitment issues.</p>
      </div>
      <i class="moonlight" aria-hidden="true"></i>
      <div class="prop">${cassette('#3A52EE', 'Heartbreak')}</div>`,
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
        <h2>You told me you have a type.</h2>
        <p class="sub">${m.genres.join(', ')} and Alternative. That isn't a type. That's keeping your options open.</p>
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

  const roster = {
    key: 'roster',
    bg: '#FFC24A',
    ink: DARK,
    html: `
      <h2>I asked who your number one was.</h2>
      <p class="month">${m.ones[0][0]}</p>
      <p class="huge now">${m.ones[0][1]}</p>
      <button type="button" class="act">Next month</button>
      <p class="sub" aria-live="polite">${m.ones[0][2]}</p>
      <div class="prop">${cassette('#F4502F', m.ones[0][1])}</div>`,
    enter(el) {
      let n = 0;
      const now = $('.now', el);
      $('.act', el).onclick = (e) => {
        n = (n + 1) % m.ones.length;
        const [month, artist, says] = m.ones[n];
        play('button', 0.5);
        $('.month', el).textContent = month;
        now.textContent = artist;
        $('.prop', el).innerHTML = cassette(COLORS[n % COLORS.length], artist);
        boing($('.prop', el));
        animate(now, slideIn(160, 0), 180);
        $('.sub', el).textContent = says;
        e.currentTarget.textContent = n === m.ones.length - 1 ? 'Back to January' : 'Next month';
      };
    },
  };

  const triangle = {
    key: 'triangle',
    bg: '#3A52EE',
    ink: CREAM,
    html: `
      <h2>In October you were seeing three artists at once.</h2>
      <p class="sub" aria-live="polite">They all know each other. They made a song together. Tap one.</p>
      <div class="three">${m.october.map((a, i) => `<button type="button">${cassette(COLORS[i])}<b>${a}</b></button>`).join('')}</div>`,
    enter(el) {
      const all = $$('.three button', el);
      all.forEach((b, i) => {
        animate(b, pop, 380, SPRING, 200 + i * 140);
        b.onclick = () => {
          const other = m.october[(i + 1) % 3];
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
        <h2>You soft launched ${m.launch.artist} in June.</h2>
        <p class="sub back">One song, four plays, told nobody. It took you until November to make it official.</p>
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
        <h2><span class="count">${m.repeat.plays}</span> plays in one month.</h2>
        <p class="sub" aria-live="polite">${m.repeat.song}, by Season 25. You'd only just met. You're always so good at the beginning.</p>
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
        <p class="sub back">Your number one song that month was ${m.breakup}. I don't have to add anything.</p>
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

  const most = Math.max(...m.months.map(([, n]) => n));
  const total = m.months.reduce((sum, [, n]) => sum + n, 0).toLocaleString('en');
  const cheating = {
    key: 'cheating',
    bg: '#FF9DBB',
    ink: DARK,
    html: `
      <h2>July to October. GitHub got 0 commits.</h2>
      <p class="sub back">Music got ${total} minutes. So you had the time. You just didn't want to talk about it.</p>
      <div class="evenings">${m.months.map(([name, n]) => `<div><b>${n.toLocaleString('en')}</b><i style="--n:${n / most}"></i><span>${name}</span></div>`).join('')}</div>`,
    enter(el) {
      const grow = [{ transform: 'scaleY(0)' }, { transform: 'none' }];
      $$('.evenings i', el).forEach((i, n) => animate(i, grow, 380, SPRING, 250 + n * 130));
      lastly(el, 1200);
    },
  };

  const player = {
    key: 'player',
    bg: '#F4502F',
    ink: DARK,
    html: `
      <div class="cov">
        <div>
          <p class="label">With music, you are a</p>
          <p class="huge">PLAYER</p>
          <p class="sub back">Over 10,000 minutes, and nobody got more than ${m.artist.minutes} of them. You do this with everyone.</p>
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
        <h2>The mixtape you never sent</h2>
        <ol>${[...m.mixtape, 'Sorry (159 Day Version)'].map((t) => `<li>${t}</li>`).join('')}</ol>
      </div>`,
    enter: (el) =>
      $$('.tracks li', el).forEach((li, i) => animate(li, slideIn(40, 0), 260, 'ease-out', 250 + i * 160)),
  };

  return [
    tape,
    longest,
    rebound,
    roster,
    situation,
    toxic,
    heartbreak,
    genre,
    triangle,
    soft,
    repeat,
    breakup,
    cheating,
    player,
    notes(3, 5, "Now it's five.", "It isn't just GitHub."),
    mixtape,
  ];
}
