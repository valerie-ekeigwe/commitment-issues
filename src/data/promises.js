// the promises you can make, and how to tell later if you kept them

export const YEAR = 2027;
const DAY = 864e5;
const PREFIX = 'commitment-issues:';

const gapSoFar = (year, now) => {
  const days = [`${YEAR}-01-01`, ...year.active, new Date(now).toISOString().slice(0, 10)];
  return Math.max(...days.slice(1).map((d, i) => Math.round((Date.parse(d) - Date.parse(days[i])) / DAY)));
};

const emptyWeeks = (year, made, now) => {
  let empty = 0;
  for (let start = Date.parse(made); start + 7 * DAY <= now; start += 7 * DAY)
    if (!year.active.some((d) => Date.parse(d) >= start - DAY && Date.parse(d) < start + 7 * DAY)) empty++;
  return empty;
};

// each check returns [kept, what happened]. null means only you know
export const PROMISES = {
  gap: {
    goal: 'Never disappear for more than 14 days',
    check: (year, { now }) => {
      const gap = gapSoFar(year, now);
      return [gap <= 14, `Your longest gap so far is ${gap} days.`];
    },
  },
  weekly: {
    goal: 'Commit once a week',
    check: (year, { made, now }) => {
      const missed = emptyWeeks(year, made, now);
      return [
        missed === 0,
        missed ? `${missed} empty ${missed === 1 ? 'week' : 'weeks'} so far.` : 'No empty weeks so far.',
      ];
    },
  },
  night: {
    goal: 'Stop committing after midnight',
    check: (year) => [year.night === 0, `${year.night} times so far.`],
  },
  words: {
    goal: 'Write commit messages that say what changed',
    check: (year) => {
      const [text, n] = year.message || ['', 0];
      return [n < 5, n < 5 ? 'Nothing repeated too much yet.' : `You wrote "${text}" ${n} times.`];
    },
  },
  open: { goal: 'Make one private repo public', check: () => [null, "I can't check this one."] },
  finish: { goal: "Finish one thing that isn't on GitHub", check: () => [null, "I can't check this one."] },
  rest: { goal: 'Take a day off', check: () => [null, "I can't check this one."] },
};

export const validIds = (ids) =>
  Array.isArray(ids) &&
  ids.length > 0 &&
  ids.length <= 3 &&
  new Set(ids).size === ids.length &&
  ids.every((id) => Object.hasOwn(PROMISES, id));

// the only thing that goes on chain. the salt stops anyone guessing who made which promise
export async function fingerprint({ login, ids, made, salt }) {
  const text = JSON.stringify([YEAR, login.toLowerCase(), [...ids].sort(), made, salt]);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return PREFIX + [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const toUrl = (text) => btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromUrl = (text) => atob(text.replace(/-/g, '+').replace(/_/g, '/'));

export const packPromise = (p) => toUrl(JSON.stringify([p.login, p.ids, p.made, p.salt, p.signature]));

export function unpackPromise(packed) {
  try {
    const [login, ids, made, salt, signature] = JSON.parse(fromUrl(packed));
    const ok =
      /^[a-z\d][a-z\d-]{0,38}$/i.test(login) &&
      validIds(ids) &&
      !Number.isNaN(Date.parse(made)) &&
      /^[a-f\d]{32}$/.test(salt) &&
      /^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(signature);
    return ok ? { login, ids, made, salt, signature } : null;
  } catch {
    return null;
  }
}

export const checkPromise = (promise, year, now = Date.now()) =>
  promise.ids.map((id) => {
    const [kept, note] = PROMISES[id].check(year, { made: promise.made, now });
    return { goal: PROMISES[id].goal, kept, note };
  });
