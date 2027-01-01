// the messy part of your year

const DAY = 864e5;
const WEEKDAYS = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
const ICKS = ['fix', 'wip', 'oops', 'final', 'test', 'update', 'again', 'temp', 'stuff', 'typo'];

const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const weekday = (date) => WEEKDAYS[new Date(date + 'T12:00').getDay()];

// the thing that shows up most in a list
function favourite(list) {
  const counts = {};
  for (const x of list) counts[x] = (counts[x] || 0) + 1;
  return Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
}

const mainLanguage = (p) =>
  Object.keys(p.langs)
    .filter((name) => !['HTML', 'CSS', 'SCSS', 'Shell'].includes(name))
    .sort((a, b) => p.langs[b] - p.langs[a])[0];

// who you were with each month. months with the same project join up
export function couples(year) {
  const list = [];
  for (let month = 0; month < 12; month++) {
    const key = `2026-${String(month + 1).padStart(2, '0')}`;
    const names = year.commits.filter((c) => c.day.startsWith(key)).map((c) => c.name);
    const name = names.length ? favourite(names) : null;
    const last = list.at(-1);
    if (last && last.name === name) last.months++;
    else list.push({ name, start: month, months: 1 });
  }
  const together = list.filter((x) => x.name);
  const changes = together.filter((x, i) => i && x.name !== together[i - 1].name).length;
  const single = list.filter((x) => !x.name).reduce((sum, x) => sum + x.months, 0);
  return changes ? { list, changes, single } : null;
}

// you were happy with one project, a new one turned up, and you never went back
export function bombshell(year) {
  let best = null;
  for (const old of year.projects) {
    const left = old.commits.at(-1).day;
    if (old.commits.length < 4 || daysBetween(left, '2026-12-31') < 30) continue;
    for (const fresh of year.projects) {
      const met = fresh.commits[0].day;
      const wait = daysBetween(left, met);
      if (fresh === old || met <= old.commits[0].day || wait < -10 || wait > 14) continue;
      if (!fresh.isNew || fresh.commits.length < 2) continue;
      const score = Math.min(old.commits.length, 30) + fresh.commits.length;
      const days = daysBetween(old.commits[0].day, met);
      if (!best || score > best.score) best = { score, old: old.name, fresh: fresh.name, met, days };
    }
  }
  return best;
}

// what most of your projects have in common, and whether your favourite has any of it
export function typeOnPaper(year) {
  const all = year.projects;
  const top = year.top;
  if (all.length < 3 || !mainLanguage(top)) return null;
  const language = favourite(all.map(mainLanguage).filter(Boolean));
  const fresh = all.filter((p) => p.isNew).length > all.length / 2;
  const hidden = all.filter((p) => p.private).length > all.length / 2;
  const free = favourite(year.active.map(weekday));
  const list = [
    [`Writes ${language}`, mainLanguage(top) === language],
    [fresh ? 'New in town' : 'Been around a while', top.isNew === fresh],
    [hidden ? 'Keeps things private' : 'Nothing to hide', top.private === hidden],
    [`Free on ${free}`, favourite(top.commits.map((c) => weekday(c.day))) === free],
  ];
  return { list, name: top.name, score: list.filter(([, yes]) => yes).length };
}

// your busiest day, if you were seeing a lot of them at once
export function busiestDate(year) {
  let best = { names: [] };
  for (const day of year.active) {
    const names = [...new Set(year.days[day].map((c) => c.name))];
    if (names.length > best.names.length) best = { day, names };
  }
  return best.names.length > 2 ? best : null;
}

export function flings(year) {
  const names = year.projects.filter((p) => p.commits.length < 3).map((p) => p.name);
  return names.length > 1 ? names : null;
}

export function ick(year) {
  const counts = ICKS.map((word) => {
    const said = new RegExp(`\\b${word}(es|ed|ing|s|d)?\\b`, 'i');
    return [word, year.commits.filter((c) => said.test(c.message)).length];
  });
  const [word, count] = counts.sort((a, b) => b[1] - a[1])[0];
  const share = count / year.commits.length;
  return count >= 8 && share >= 0.1 ? { word, count, share } : null;
}

// the repo you worked on most that belongs to somebody else
export function parents(year) {
  const theirs = year.commits.filter((c) => !c.mine && c.repo.includes('/')).map((c) => c.repo);
  if (theirs.length < 2) return null;
  const repo = favourite(theirs);
  const [family, name] = repo.split('/');
  return { family, name, count: theirs.filter((r) => r === repo).length };
}
