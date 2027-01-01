// your GitHub, read like a love life

const BORN = {
  Assembly: 1949,
  C: 1972,
  'C#': 2000,
  'C++': 1985,
  Clojure: 2007,
  Dart: 2011,
  Elixir: 2012,
  Fortran: 1957,
  Go: 2009,
  Haskell: 1990,
  Java: 1995,
  JavaScript: 1995,
  Julia: 2012,
  'Jupyter Notebook': 1991,
  Kotlin: 2011,
  Lua: 1993,
  MATLAB: 1984,
  'Objective-C': 1984,
  PHP: 1995,
  Perl: 1987,
  Python: 1991,
  R: 1993,
  Ruby: 1995,
  Rust: 2015,
  Scala: 2004,
  Svelte: 2016,
  Swift: 2014,
  TypeScript: 2012,
  Vue: 2014,
  Zig: 2016,
};
const DAY = 864e5;

// each project counts once, by the language it uses most
export function githubAge(year) {
  const born = year.projects
    .map((p) =>
      Object.entries(p.langs)
        .sort((a, b) => b[1] - a[1])
        .find(([name]) => BORN[name]),
    )
    .filter(Boolean)
    .map(([name]) => BORN[name]);
  return born.length ? Math.round(born.reduce((sum, b) => sum + 2026 - b, 0) / born.length) : null;
}

const STYLES = {
  both: { name: 'Anxious avoidant', red: 'Goes quiet without saying anything', green: 'Always comes back' },
  avoidant: { name: 'Avoidant', red: 'Goes quiet without saying anything', green: 'Gives you space' },
  anxious: { name: 'Anxious', red: 'Sends ten updates in a row', green: 'You always know where they are' },
  quiet: { name: 'Avoidant', red: 'Never texts first', green: 'Very low maintenance' },
  secure: { name: 'Secure', red: 'Makes everyone else look bad', green: 'Shows up every week' },
};

export function attachment(year) {
  const clingy = [...year.active].sort((a, b) => year.days[b].length - year.days[a].length)[0];
  const most = year.days[clingy].length;
  const steady = year.active.length >= 120 && year.gap.days <= 21;
  const leaves = year.gap.days >= 45;
  const clings = most >= 12 && most / year.commits.length >= 0.08;
  let kind = year.active.length < 20 ? 'quiet' : 'secure';
  if (clings) kind = 'anxious';
  if (leaves) kind = clings ? 'both' : 'avoidant';
  if (steady) kind = 'secure';
  return { kind, ...STYLES[kind], clingy, most };
}

// the project of yours that has waited longest
export function theEx(year, now = Date.now()) {
  const waiting = year.started
    .filter((p) => p.commits.length > 1 && p.commits.every((c) => c.mine))
    .map((p) => ({ name: p.name, last: p.commits.at(-1).day }))
    .sort((a, b) => (a.last < b.last ? -1 : 1));
  const ex = waiting[0];
  if (!ex) return null;
  const days = Math.floor((now - Date.parse(ex.last)) / DAY);
  if (days < 30) return null;
  const newest = waiting.at(-1);
  return { name: ex.name, days, rival: newest.last > ex.last ? newest.name : null };
}
