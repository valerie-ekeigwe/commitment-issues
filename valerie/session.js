import { $, $$, SPRING, animate, countUp, slideIn, wait } from '../src/lib/dom.js';
import { scatter, times } from '../src/lib/words.js';
import { ART, OBJS } from '../src/art/characters.js';
import { figure, fit, thing } from '../src/art/draw.js';
import { age } from '../src/story/pages/age.js';
import { calendar } from '../src/story/pages/calendar.js';
import { ex } from '../src/story/pages/ex.js';
import { gap } from '../src/story/pages/gap.js';
import { ick } from '../src/story/pages/ick.js';
import { reveal } from '../src/story/pages/reveal.js';
import { share } from '../src/story/pages/share.js';
import { style } from '../src/story/pages/style.js';
import { type } from '../src/story/pages/type.js';
import { byName, daysBetween, metTogether, minutesBetween } from './git.js';
import { JOBS, OPEN } from './things.js';
import { votePage } from './vote.js';

const DARK = '#14100F';
const CREAM = '#FFE9E2';
const COLORS = ['#F4502F', '#3A52EE', '#12946B', '#7A3FC4', '#650D28', '#B95712'];

// same coat. he put his glasses on and brought a notepad
const GLASSES = `<g fill="none" stroke="#F4502F" stroke-width="10" stroke-linecap="round"><circle cx="162" cy="292" r="36"/><circle cx="228" cy="292" r="36"/><path d="M126 288 L108 278 M264 288 L282 278"/></g>`;
const NOTES = `<g stroke="${DARK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" transform="rotate(-5 195 510)"><path d="M118 426 H272 V612 H118 Z" fill="#FFC24A"/><path d="M132 446 H258 V598 H132 Z" fill="${CREAM}"/><path d="M168 412 H222 V444 H168 Z" fill="#FF9DBB"/><path d="M150 480 H238 M150 508 H238 M150 536 H206" fill="none"/><path d="M104 528 C92 536 94 562 112 566 L140 560 C150 552 146 532 134 528 Z M286 528 C298 536 296 562 278 566 L250 560 C240 552 244 532 256 528 Z" fill="#FFB8CC"/></g>`;
const therapist = `<svg data-fit aria-hidden="true"><g>${ART.front}${GLASSES}${NOTES}</g></svg>`;

// three wires and it was basically finished
const BREADBOARD = `
  <svg viewBox="0 0 240 300" aria-hidden="true"><g stroke="${DARK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M10 214 H230 V292 H10 Z" fill="${CREAM}"/>
    <path d="M26 234 H214 M26 272 H214" stroke-width="5" stroke-dasharray="1 13"/>
    <path d="M26 253 H214" stroke="#F4502F" stroke-width="4"/>
    <path d="M84 190 C84 220 50 204 50 234" fill="none" stroke="#F4502F" stroke-width="8"/>
    <path d="M120 190 V234" fill="none" stroke="#3A52EE" stroke-width="8"/>
    <path d="M156 190 C156 220 192 204 192 234" fill="none" stroke="#12946B" stroke-width="8"/>
    <g transform="translate(20 0)">${OBJS.buddy}</g>
  </g></svg>`;

const reply = (text) => `<div class="reply"><p>Valerie</p><q>${text}</q></div>`;
// he asks, she takes a second, then he says something back
const talk = (el) => {
  const answer = $('.reply', el);
  const back = $('.back', el);
  if (answer) animate(answer, slideIn(-60, 0), 360, 'ease-out', 1000);
  if (back) animate(back, [{ opacity: 0 }, { opacity: 1 }], 260, 'ease-out', answer ? 2500 : 1100);
};

const START = Date.parse('2026-05-01');
const LENGTH = Date.parse('2027-01-03') - START;

// screens from the app, with him in his glasses
const wearing = (page) => ({ ...page, html: page.html.replace(figure('front'), therapist) });

export function session(commits, year, tall) {
  const people = byName(commits);
  const blueprint = people.get('Blueprint');
  const asha = people.get('ASHA');
  const left = blueprint.at(-1);
  const met = asha[0];
  const lateNight = blueprint.find((c) => c.time === '5:35 AM');
  const gone = asha.at(-1);
  const back = commits[commits.indexOf(gone) + 1];
  const days = daysBetween(gone, back);
  const four = metTogether(people);
  const looks = people.get('Keepsake').filter((c) => c.message === 'look again');

  const cover = {
    key: 'cover',
    bg: '#FF9DBB',
    ink: DARK,
    html: `
      <div class="cov">
        <div>
          <p class="cmd">git commit -m</p>
          <p class="big">"valerie<br>is seeing<br>someone"</p>
          <p class="sum">He's a therapist and an engineer.<br>He read all her commits before she sat down.</p>
        </div>
        <div class="fig">${therapist}</div>
      </div>`,
    enter: (el) =>
      animate(
        $('.fig', el),
        [{ translate: '0 110%' }, { translate: '0 -4%', offset: 0.7 }, { translate: '0 0' }],
        520,
      ),
  };

  const row = ([who, theirs], i) => `
    <li><b>${who}</b><i style="color:${COLORS[i % COLORS.length]}">${theirs
      .map((c) => `<s style="left:${(((c.when - START) / LENGTH) * 100).toFixed(1)}%"></s>`)
      .join('')}</i><em>${theirs.length}</em></li>`;
  const everyone = {
    key: 'people',
    bg: '#FFB38A',
    ink: DARK,
    html: `
      <h2>You've been seeing ${people.size} people.</h2>
      <p class="sub">On ${lateNight.date} you were up at ${lateNight.time} for Blueprint.</p>
      <ul class="seeing">${[...people].map(row).join('')}</ul>
      <p class="from-to">${['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m) => `<span>${m}</span>`).join('')}</p>`,
    enter(el) {
      $$('.seeing s', el).forEach((s, i) =>
        animate(s, [{ transform: 'scaleY(0)' }, { transform: 'none' }], 200, SPRING, 200 + i * 12),
      );
    },
  };

  const hour = {
    key: 'hour',
    bg: '#650D28',
    ink: CREAM,
    html: `
      <div class="side">
        <h2>On ${left.date} you left Blueprint at ${left.time}.</h2>
        <h2>You were with ASHA at ${met.time}.</h2>
        <p class="num" data-count="${minutesBetween(left, met)}">${minutesBetween(left, met)}</p>
        <p class="after">minutes.</p>
        <p class="sub back">ASHA lasted a week.</p>
      </div>
      <div class="fig">${figure('shh')}</div>`,
    enter(el) {
      countUp(el);
      talk(el);
    },
  };

  const quiet = {
    key: 'quiet',
    bg: '#16255E',
    ink: CREAM,
    html: `
      <h2><em>${days} days.</em> What happened?</h2>
      ${reply('I just never made any commits or pushed to git.')}
      <p class="sub back">Yes, I got that part.</p>
      <div class="void" aria-hidden="true">${times(days, () => '<i></i>')}</div>`,
    enter(el) {
      talk(el);
      $$('.void i', el).forEach((i, n) => animate(i, [{ opacity: 0 }, { opacity: 1 }], 1, 'linear', n * 6));
    },
  };

  const spot = (date) => ((Date.parse(date) - gone.when) / (back.when - gone.when)) * 100;
  const job = ([name, did, start, end, color]) => {
    const from = Math.max(0, spot(start));
    return `<li style="margin-left:${from}%;width:${Math.min(100, spot(end)) - from}%;background:${color}"><b>${name}</b><span>${did}</span></li>`;
  };
  const jobs = {
    key: 'jobs',
    bg: CREAM,
    ink: DARK,
    html: `
      <h2>So I looked you up on LinkedIn.</h2>
      <ul class="jobs">${JOBS.map(job).join('')}</ul>
      <p class="ends"><span>${gone.date}</span><span>${back.date}</span></p>
      <p class="sub back">Three jobs and a club. You could have texted GitHub.</p>`,
    enter(el) {
      const wipe = [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }];
      $$('.jobs li', el).forEach((li, i) =>
        animate(li, wipe, 620, 'cubic-bezier(.65,0,.2,1)', 350 + i * 320),
      );
      animate($('.back', el), [{ opacity: 0 }, { opacity: 1 }], 260, 'ease-out', 2200);
    },
  };

  const exes = {
    key: 'exes',
    bg: '#B8CC3C',
    ink: DARK,
    html: `
      <h2>You dumped three people in November.</h2>
      <ul class="over">${['an airport', 'a rocket', 'three old TVs'].map((who) => `<li><span>${who}</span></li>`).join('')}</ul>
      <p class="sub back">They were all your portfolio.</p>`,
    enter(el) {
      const cut = [{ transform: 'scaleX(0)' }, { transform: 'none' }];
      $$('.over li', el).forEach((li, i) => {
        animate(li, slideIn(-80, 0), 300, 'ease-out', 150 + i * 140);
        if (li.isConnected)
          li.animate(cut, {
            duration: 240,
            delay: 900 + i * 260,
            fill: 'backwards',
            pseudoElement: '::after',
          });
      });
      animate($('.back', el), [{ opacity: 0 }, { opacity: 1 }], 260, 'ease-out', 1900);
    },
  };

  const tag = (c, i) => `
    <li style="--tilt:${(scatter(i + 2) - 0.5) * 12}deg;--drop:${scatter(i + 7) * 1.4};--band:${COLORS[i]}">
      <span>my name is</span><b>${c.who}</b>
    </li>`;
  const christmas = {
    key: 'four',
    bg: '#1E1B33',
    ink: CREAM,
    html: `
      <h2>It's ${four[0].time} on Christmas and you show up with four new people.</h2>
      <ul class="tags">${four.map(tag).join('')}</ul>
      ${reply('I just wanted to have them on there.')}
      <div class="fig moon">${figure('moon')}</div>`,
    enter(el) {
      const stick = (li) => [
        { transform: 'scale(0) rotate(40deg)' },
        { transform: `rotate(${li.style.getPropertyValue('--tilt')})` },
      ];
      $$('.tags li', el).forEach((li, i) => animate(li, stick(li), 340, SPRING, 250 + i * 130));
      talk(el);
    },
  };

  const PALETTE = [CREAM, '#FF9DBB', '#F4502F', '#FFC24A', '#5CC7A3'];
  const EYES = `<svg data-fit aria-hidden="true" class="eyes"><g><g stroke="${DARK}" stroke-width="6">${ART.eyes}</g></g></svg>`;
  const look = {
    key: 'look',
    bg: '#0D0A0C',
    ink: CREAM,
    html: `<h2>Then you kept texting Keepsake.</h2><div class="said"></div>`,
    async enter(el) {
      const said = $('.said', el);
      for (const [i, c] of looks.entries()) {
        if (!el.isConnected) return;
        said.innerHTML = `<p class="quote" style="color:${PALETTE[i % 5]}">look again</p><p>${c.date}, ${c.time}</p>`;
        await wait(i < 2 ? 420 : Math.max(95, 300 - i * 24));
      }
      if (!el.isConnected) return;
      said.innerHTML = `<p class="quote final" aria-label="look again">l${EYES}k again</p><p>${looks.length} times. I think it saw you.</p>`;
      fit(said);
      animate(said.firstChild, [{ transform: 'scale(1.15)' }, { transform: 'none' }], 240);
    },
  };

  const DROP = [
    { transform: 'translateY(-90vh) rotate(12deg)' },
    { transform: 'scale(1.06,.88)', offset: 0.75 },
    { transform: 'none' },
  ];
  const more = {
    key: 'more',
    bg: '#12946B',
    ink: CREAM,
    html: `
      <h2>You have eight things open. Why start another one?</h2>
      ${reply('New ideas. I get eager to build the next new thing.')}
      <div class="table"></div>
      <div class="bench">${OPEN.map((t) => `<div>${thing(t.art)}<b>${t.name}</b></div>`).join('')}</div>`,
    enter(el) {
      $$('.bench div', el).forEach((d, i) => animate(d, DROP, 460, 'ease-in', 100 + i * 90));
      talk(el);
    },
  };

  const love = {
    key: 'love',
    bg: '#FF9DBB',
    ink: DARK,
    html: `
      <h2>Which one do you love?</h2>
      ${reply('My portfolio or Phone buddy.')}
      <p class="sub back">That's two.</p>
      <div class="pair">${thing('print')}${thing('buddy')}</div>`,
    enter(el) {
      talk(el);
      $$('.pair svg', el).forEach((svg, i) =>
        animate(svg, [{ transform: 'scale(0)' }, { transform: 'none' }], 380, SPRING, 1100 + i * 260),
      );
    },
  };

  const LAND = [
    { transform: 'scale(1.5)', opacity: 0 },
    { transform: 'none', opacity: 1 },
  ];
  const zero = {
    key: 'zero',
    bg: '#FFC24A',
    ink: DARK,
    html: `
      <div class="side">
        <h2>You did the CAD for Phone buddy and wired it up. Then you gave it</h2>
        <p class="num">0</p>
        <p class="after">commits.</p>
        <p class="sub back">It never left the breadboard.</p>
      </div>
      <div class="solo">${BREADBOARD}</div>`,
    enter(el) {
      animate($('.num', el), LAND, 280, 'ease-in', 400);
      talk(el);
    },
  };

  const satellite = people.get('Satellite Detector');
  const returned = satellite.find((c) => c.day > satellite[0].day);
  const withEach = [
    ['Blueprint', 'Anxious', `${blueprint.length} commits in three weeks`],
    ['ASHA', 'Avoidant', `Gone after ${daysBetween(met, gone)} days`],
    ['Keepsake', 'Anxious', `"look again", ${looks.length} times`],
    ['Satellite Detector', 'On and off', `Came back at ${returned.time} on Christmas`],
    ['Phone buddy', 'Avoidant', 'Still on the breadboard'],
  ];
  const each = {
    key: 'each',
    bg: '#7A3FC4',
    ink: CREAM,
    html: `
      <h2>It depends who you're with.</h2>
      <ul class="each">${withEach.map(([who, how, why]) => `<li><span>${who}</span><b>${how}</b><span>${why}</span></li>`).join('')}</ul>`,
    enter(el) {
      $$('.each li', el).forEach((li, i) => animate(li, slideIn(0, 40), 300, 'ease-out', 200 + i * 220));
    },
  };

  const avoidant = {
    key: 'avoidant',
    bg: '#A9D3FF',
    ink: DARK,
    html: `
      <h2>You leave as soon as it gets serious.</h2>
      ${reply("I just have so many ideas, I can't help it.")}
      <p class="sub back">That's the second time you've told me about your ideas.</p>
      <div class="fig">${therapist}</div>`,
    enter: talk,
  };

  const verdict = {
    key: 'verdict',
    bg: '#F4502F',
    ink: DARK,
    html: `
      <p class="label">I don't say this to everyone. You have</p>
      <p class="big">commitment<br>issues</p>
      <p class="sub back">Eight open, and none of them finished.</p>`,
    enter(el) {
      animate($('.big', el), LAND, 300, 'ease-in', 700);
      animate($('.back', el), [{ opacity: 0 }, { opacity: 1 }], 260, 'ease-out', 1700);
    },
  };

  const card = share(year);
  const keep = {
    ...card,
    async enter(el) {
      await card.enter(el);
      $('.again', el).onclick = () => location.reload();
    },
  };

  const next = {
    key: 'next',
    bg: '#3A52EE',
    ink: CREAM,
    html: `
      <p class="label">That's our time.</p>
      <p class="big">Next patient</p>
      ${reply('I made a version for your GitHub. You can all try it.')}
      <a class="act" href="/">Try yours</a>
      <div class="chair">${thing('box')}</div>`,
    enter: talk,
  };

  return [
    cover,
    calendar(year, tall),
    age(year),
    type(year),
    everyone,
    hour,
    wearing(ick(year)),
    ex(year),
    gap(year, tall),
    quiet,
    jobs,
    exes,
    christmas,
    look,
    more,
    love,
    zero,
    reveal(year),
    wearing(style(year)),
    each,
    avoidant,
    verdict,
    votePage(),
    keep,
    next,
  ];
}
