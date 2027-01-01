const DAY = 864e5;
const ROBOT_REPEATS = 20;
const HUGE_COMMIT = 20000;

const sum = (list, pick) => list.reduce((total, x) => total + pick(x), 0);
const clamp = (x) => Math.max(1, Math.min(99, Math.round(x)));
const most = (counts) => Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

function localTime(tz) {
  const f = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  return (iso) => {
    const p = Object.fromEntries(f.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
  };
}

// daily bots commit under your name in other people's repos
function findRobots(commits) {
  const seen = {};
  for (const c of commits) {
    const key = c.repo + '\n' + c.message;
    seen[key] = (seen[key] || 0) + 1;
  }
  return (c) => c.repo.includes('/') && !c.mine && seen[c.repo + '\n' + c.message] >= ROBOT_REPEATS;
}

function longestGap(days) {
  let gap = { days: 0, from: days[0], to: days[0] };
  for (let i = 1; i < days.length; i++) {
    const length = (Date.parse(days[i]) - Date.parse(days[i - 1])) / DAY;
    if (length > gap.days) gap = { days: length, from: days[i - 1], to: days[i] };
  }
  return gap;
}

function longestStreak(days) {
  let best = days.length ? 1 : 0;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    run = Date.parse(days[i]) - Date.parse(days[i - 1]) === DAY ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}

export function readYear(data, includePrivate) {
  const local = localTime(data.tz);
  const all = data.commits
    .map(([iso, repo, added, deleted, message]) => {
      const info = data.repos[repo];
      const real = added !== null && added + deleted <= HUGE_COMMIT;
      const at = local(iso);
      return {
        at,
        day: at.slice(0, 10),
        hour: +at.slice(11, 13),
        repo,
        name: info.name,
        mine: info.mine !== false,
        added: real ? added : 0,
        deleted: real ? deleted : 0,
        message: message.split('\n')[0],
        private: info.private,
      };
    })
    .filter((c) => includePrivate || !c.private)
    .sort((a, b) => (a.at < b.at ? -1 : 1));

  const isRobot = findRobots(all);
  const commits = all.filter((c) => !isRobot(c));
  const robots = all.length - commits.length;
  const days = {};
  const projects = {};
  const hours = Array(24).fill(0);
  const minutes = {};
  const messages = {};
  const languages = {};

  for (const c of commits) {
    (days[c.day] ??= []).push(c);
    const info = data.repos[c.repo];
    const p = (projects[c.name] ??= {
      name: c.name,
      about: info.about || '',
      parts: info.parts || [],
      langs: {},
      private: c.private,
      isNew: info.isNew,
      commits: [],
      added: 0,
      deleted: 0,
    });
    p.commits.push(c);
    p.added += c.added;
    p.deleted += c.deleted;
    hours[c.hour]++;
    minutes[c.at] = (minutes[c.at] || 0) + 1;
    if (c.message && !/^merge /i.test(c.message)) messages[c.message] = (messages[c.message] || 0) + 1;
  }

  const repos = [...new Set(commits.map((c) => c.repo))];
  for (const r of repos)
    for (const [lang, n] of Object.entries(data.repos[r].langs || {})) {
      languages[lang] = (languages[lang] || 0) + n;
      const p = projects[data.repos[r].name].langs;
      p[lang] = (p[lang] || 0) + n;
    }

  const list = Object.values(projects).sort(
    (a, b) => b.added - a.added || b.commits.length - a.commits.length,
  );
  const active = Object.keys(days).sort();
  const gap = longestGap(active);
  const started = list.filter((p) => p.isNew);
  const top = [...list].sort((a, b) => b.commits.length - a.commits.length)[0];
  const night = sum(hours.slice(0, 5), (h) => h);
  const hidden = repos.filter((r) => data.repos[r].private).length;
  const total = commits.length || 1;

  const dumps = active.map((day) => {
    const byProject = {};
    for (const c of days[day]) byProject[c.name] = (byProject[c.name] || 0) + c.deleted;
    return { day, deleted: sum(days[day], (c) => c.deleted), name: most(byProject)[0] };
  });
  const bonds = repos
    .filter((r) => data.repos[r].since && data.repos[r].mine !== false)
    .map((r) => {
      const last = commits.findLast((c) => c.repo === r);
      return {
        repo: r,
        name: last.name,
        days: Math.round((Date.parse(last.day) - Date.parse(data.repos[r].since)) / DAY),
      };
    });

  const scores = [
    ['The Vanisher', clamp(gap.days / 1.6)],
    ['Secret Builder', clamp((hidden / (repos.length || 1)) * 100)],
    ['Serial Starter', clamp(started.length * 5.6)],
    ['Night Shift', clamp((night / Math.max(20, total)) * 200)],
    ['Lifer', clamp(((top?.commits.length || 0) / Math.max(20, total)) * 100)],
    ['Clockwork', clamp(active.length / 3.65)],
  ].sort((a, b) => b[1] - a[1]);

  return {
    login: data.login,
    commits,
    robots,
    repos: repos.length,
    hidden,
    days,
    active,
    gap,
    streak: longestStreak(active),
    projects: list,
    started,
    top,
    hours,
    night,
    languages: Object.entries(languages).sort((a, b) => b[1] - a[1]),
    message: most(messages),
    busiest: most(minutes),
    clearout: dumps.sort((a, b) => b.deleted - a.deleted)[0],
    longest: bonds.sort((a, b) => b.days - a.days)[0],
    added: sum(commits, (c) => c.added),
    deleted: sum(commits, (c) => c.deleted),
    scores,
  };
}
