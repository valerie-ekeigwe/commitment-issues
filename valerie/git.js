// just enough git to go through my year. it reads the same file the app uses for my username
import { NAMES } from './things.js';

const ZONE = { timeZone: 'America/Toronto' };
const clock = new Intl.DateTimeFormat('en-US', { ...ZONE, hour: 'numeric', minute: '2-digit' });
const date = new Intl.DateTimeFormat('en-US', { ...ZONE, month: 'long', day: 'numeric' });
// swedish dates are already year-month-day, so they sort
const key = new Intl.DateTimeFormat('sv-SE', ZONE);

export async function clone() {
  const { commits } = await fetch('/demo/valerie.json').then((r) => r.json());
  return commits
    .map(([iso, repo, , , message]) => {
      const when = new Date(iso);
      const time = clock.format(when);
      return { when, who: NAMES[repo], message, day: key.format(when), date: date.format(when), time };
    })
    .sort((a, b) => a.when - b.when);
}

export function byName(commits) {
  const people = new Map();
  for (const c of commits) people.set(c.who, [...(people.get(c.who) || []), c]);
  return people;
}

export const minutesBetween = (a, b) => Math.round((b.when - a.when) / 6e4);
export const daysBetween = (a, b) => Math.round((Date.parse(b.day) - Date.parse(a.day)) / 864e5);

// the minute when the most of them showed up for the first time
export function metTogether(people) {
  const minutes = new Map();
  for (const [first] of people.values()) {
    const at = first.date + first.time;
    minutes.set(at, [...(minutes.get(at) || []), first]);
  }
  return [...minutes.values()].sort((a, b) => b.length - a.length)[0];
}
