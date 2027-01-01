// just enough git to go through my year. it reads the same file the app uses for my username
const ZONE = 'America/Toronto';
const clock = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, hour: 'numeric', minute: '2-digit' });
const date = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, month: 'short', day: 'numeric' });
// swedish dates are already year-month-day, so they sort
const key = new Intl.DateTimeFormat('sv-SE', { timeZone: ZONE });

export async function clone() {
  const { commits } = await fetch('/demo/valerie.json').then((r) => r.json());
  return commits
    .map(([iso, repo, , , message]) => {
      const when = new Date(iso);
      return {
        when,
        repo,
        message,
        day: key.format(when),
        date: date.format(when),
        time: clock.format(when),
      };
    })
    .sort((a, b) => a.when - b.when);
}

export const log = (commits, { since = '', until = '9999', repo, grep } = {}) =>
  commits.filter(
    (c) =>
      c.day >= since &&
      c.day <= until &&
      (!repo || c.repo === repo) &&
      (!grep || (c.message || '').includes(grep)),
  );

export function byRepo(commits) {
  const repos = new Map();
  for (const c of commits) repos.set(c.repo, [...(repos.get(c.repo) || []), c]);
  return [...repos];
}

export const minutesBetween = (a, b) => Math.round((b.when - a.when) / 6e4);
export const daysBetween = (a, b) => Math.round((Date.parse(b.day) - Date.parse(a.day)) / 864e5);

// how many landed in the busiest single minute
export function sameMinute(commits) {
  const minutes = new Map();
  for (const c of commits) {
    const at = c.date + c.time;
    minutes.set(at, [...(minutes.get(at) || []), c]);
  }
  return [...minutes.values()].sort((a, b) => b.length - a.length)[0];
}
