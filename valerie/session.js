import { PICTURES, THINGS } from './art.js';
import { byRepo, daysBetween, log, minutesBetween, sameMinute } from './git.js';

const NAMES = {
  'blueprint-website': 'Blueprint',
  'ASHA-web': 'ASHA',
  'ASHA-backend': 'ASHA',
  'valerie-ekeigwe': 'My profile',
  'satellite-detector': 'Satellite Detector',
  'contribution-sky': 'Contribution Sky',
  darkroom: 'My portfolio',
  huddle: 'Huddle',
  shelfie: 'Shelfie',
  envoy: 'E-nvoy',
  still: 'Still',
  keepsake: 'Keepsake',
};
const name = (c) => NAMES[c.repo];

// the eight i started and haven't finished
export const OPEN = [
  [
    'buddy',
    'Phone buddy',
    'Sits on the back of my phone and shows what I have next, so I stay off it.',
    'No commits. Ever.',
  ],
  ['darkroom', 'My portfolio', 'You scroll through it like a darkroom.', 'Nobody has seen it.'],
  [
    'huddle',
    'Huddle',
    'Locks our phones so my friends and I study.',
    'The second puck needs a circuit board.',
  ],
  ['shelfie', 'Shelfie', 'Tells you when your makeup expires.', 'Lives on my phone and nowhere else.'],
  ['still', 'Still', "Turns an iPad you're not using into a home screen.", "The stand isn't done."],
  ['kobo', 'Giant Kobo', "A wall-sized Kobo that tracks what I'm reading.", 'All plans so far.'],
  [
    'bookmark',
    'Smart bookmark',
    "For paper books. It gets sad when I don't read.",
    "Only an idea, and it's already sad.",
  ],
  ['pandem', 'Pandem', 'Takes orders for home cooks.', 'It wants to see other kitchens.'],
];

const bill = (text, more = '') => `<p class="bill" ${more}><b>Bill</b>${text}</p>`;
const me = (text, mood = 'happy') => `<p class="me" data-mood="${mood}"><b>Valerie</b>${text}</p>`;
const type = (command) => `<p class="cmd" data-type="${command.replace(/"/g, '&quot;')}">$ <span></span></p>`;
const print = (rows, more = '') =>
  `<ul class="out ${more}">${rows.map((r) => `<li>${r}</li>`).join('')}</ul>`;
const part = (wall, ...html) => `<section data-wall="${wall}">${html.join('')}</section>`;

const START = Date.parse('2026-05-01');
const LENGTH = Date.parse('2027-01-01') - START;
const along = (when) => (((when - START) / LENGTH) * 100).toFixed(2);

function everyone(commits) {
  const people = byRepo(commits.map((c) => ({ ...c, repo: name(c) })));
  const rows = people.map(
    ([who, theirs]) =>
      `<span>${who}</span><i>${theirs.map((c) => `<s style="left:${along(c.when)}%"></s>`).join('')}</i><em>${theirs.length}</em>`,
  );
  const months = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return print(
    [...rows, `<span></span><i class="months">${months.map((m) => `<u>${m}</u>`).join('')}</i><em></em>`],
    'lanes',
  );
}

const line = (c) => `<time>${c.date}, ${c.time}</time> <span>${name(c)}</span> ${c.message || ''}`;

const slip = ([id, title, what, flag]) => `
  <li data-id="${id}">
    <div class="pic">${THINGS[id]()}</div>
    <h3>${title}</h3>
    <p>${what}</p>
    <p class="flag">${flag}</p>
    <p class="tally" aria-live="polite"></p>
    <button type="button">Commit to this one</button>
  </li>`;

export function session(commits) {
  const blueprint = log(commits, { repo: 'blueprint-website' });
  const asha = commits.filter((c) => name(c) === 'ASHA');
  const left = blueprint.at(-1);
  const met = asha[0];
  const late = log(blueprint, { since: '2026-05-20', until: '2026-05-20' })[0];

  const back = log(commits, { since: '2026-06-13' })[0];
  const gone = daysBetween(asha.at(-1), back);

  const christmas = log(commits, { since: '2026-12-24', until: '2026-12-27' });
  const introduced = sameMinute(christmas.filter((c) => c === log(commits, { repo: c.repo })[0]));
  const looks = log(commits, { repo: 'keepsake', grep: 'look again' });
  const nobody = `<span class="empty">${'<i></i>'.repeat(gone)}</span>`;

  return [
    part(
      '#3D2A5C',
      `<header>
        <p>Patient: valerie-ekeigwe<br>Therapist: Bill, rubber duck and engineer<br>Year: 2026</p>
        <h1>Valerie is seeing someone</h1>
        <p class="big">It's a therapist. He read all my commits before I sat down.</p>
      </header>`,
      bill("Hi Valerie. I don't really do feelings, so I ran your git log."),
    ),
    part(
      '#27506B',
      type('git log --author=valerie --since=2026'),
      everyone(commits),
      bill("You've been seeing a lot of people."),
      bill(
        `Blueprint got ${blueprint.length} commits. On ${late.date} you were up at ${late.time} for them.`,
      ),
      `<p class="quiet" data-mood="happy">It was a 404.</p>`,
    ),
    part(
      '#7E2A3E',
      type('git log --since="Jun 5" --until="Jun 5"'),
      print([line(left), line(met)]),
      bill(`You said goodbye to Blueprint at ${left.time}. You were with ASHA at ${met.time}.`),
      bill(`That's ${minutesBetween(left, met)} minutes.`, 'data-mood="caught"'),
      `<p class="quiet" data-mood="away">...</p>`,
      bill(`ASHA lasted ${daysBetween(met, asha.at(-1))} days.`),
    ),
    part(
      '#15121F',
      type('git log --since="Jun 13" --until="Nov 17"'),
      nobody,
      bill(`Nothing for ${gone} days. What happened?`),
      me('I just never made any commits or pushed to git.', 'flat'),
      bill("Yes. That's what this says."),
      type('cat linkedin.txt'),
      print([
        '<time>May to Aug</time> Nursing office, full time. Moved their placement site, built an agent',
        '<time>Aug to now</time> Student Engagement. Planning events, building another agent',
        '<time>All year</time> Capsrow, contract work',
      ]),
      `<figure>${PICTURES.office()}<figcaption>July, probably</figcaption></figure>`,
      bill('So you had three jobs.'),
      bill('You could have told GitHub. It was waiting up.', 'data-mood="away"'),
    ),
    part(
      '#8A3B22',
      type('git branch -D airport rocket old-tvs'),
      print(['Deleted branch airport.', 'Deleted branch rocket.', 'Deleted branch old-tvs.']),
      `<figure>${PICTURES.sites()}<figcaption>November</figcaption></figure>`,
      bill('You ended three things in November. Who were they?'),
      `<p class="quiet" data-mood="away">They were all my portfolio.</p>`,
    ),
    part(
      '#1E5A45',
      type('git log --since="Dec 24" --until="Dec 27"'),
      print(introduced.map(line)),
      bill(
        `It's ${introduced[0].time} on Christmas and you introduce ${introduced.length === 4 ? 'four' : introduced.length} projects to GitHub in the same minute.`,
        'data-mood="caught"',
      ),
      bill('What was going on with you?'),
      me('I just wanted to have them on there.', 'flat'),
      type('git log --grep="look again" keepsake'),
      print(
        looks.map((c) => `<time>${c.date}, ${c.time}</time> look again`),
        'tight',
      ),
      bill(`You told Keepsake to look again ${looks.length} times.`),
      bill('It was looking.', 'data-mood="away"'),
    ),
    part(
      '#35407E',
      type('git stash list'),
      print(OPEN.map(([, title, , flag], i) => `<time>stash@{${i}}</time> ${title}. ${flag}`)),
      bill("You started all eight of these. Why start another one before you've finished one?"),
      me('New ideas. I get eager to build the next new thing.', 'happy'),
      bill('And which one do you love?'),
      me('My portfolio or the back of phone assistant thing.', 'happy'),
      bill("That's two.", 'data-mood="caught"'),
      type('git log phone-buddy'),
      print(["fatal: your current branch 'phone-buddy' does not have any commits yet"], 'bad'),
      bill("You love it and you've never committed to it once.", 'data-mood="closed"'),
    ),
    part(
      '#3D2A5C',
      type('git status'),
      print(
        [
          'On branch 2026',
          'Changes not staged for commit:',
          ...OPEN.map(([, title]) => `<span class="mod">started:&nbsp; ${title}</span>`),
          'no changes added to commit',
        ],
        'tight',
      ),
      bill("Okay. I don't say this to everyone."),
      `<p class="stamp" data-mood="caught">You have commitment issues</p>`,
    ),
    part(
      '#7E2A3E',
      type('git commit -m "one of these"'),
      bill("Here's your homework. You finish one."),
      bill("You'd pick the easy one, so everybody reading this is picking for you.", 'data-mood="away"'),
      `<p class="big" id="vote-says">Vote for the one I have to commit to. On January 31 I start on the winner.</p>
      <ul id="slips">${OPEN.map(slip).join('')}</ul>
      <p class="why">I run this site, so if I kept the votes myself I could quietly lose a few. They're on Solana, where I can't delete one. Your browser counts them from there and skips any this site didn't sign. You don't need a wallet, and nothing about you is saved with your vote.</p>`,
    ),
    part(
      '#C4472E',
      type('exit'),
      bill("That's our time."),
      me('He takes other people too. I made a version for your GitHub, and you can all try it.', 'happy'),
      `<a class="next" href="/">Get your own commitment issues</a>
      <p class="why">It reads your 2026 on GitHub and tells you your attachment style, your ex and who you ghosted.</p>`,
    ),
  ].join('');
}
