const API = 'https://api.github.com';
const PAGES = 9;
const timeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export class GitHubError extends Error {}

async function get(path) {
  let res;
  try {
    res = await fetch(API + path, { headers: { Accept: 'application/vnd.github+json' } });
  } catch {
    throw new GitHubError('offline');
  }
  if (res.status === 404 || res.status === 422) throw new GitHubError('missing');
  if (res.status === 403 || res.status === 429) throw new GitHubError('busy');
  if (!res.ok) throw new GitHubError('offline');
  return res.json();
}

// our server reads everything. if it's busy, your browser asks GitHub and gets the newest 900
export async function publicYear(login) {
  const res = await fetch(`/api/public?login=${encodeURIComponent(login.toLowerCase())}`).catch(() => null);
  if (res?.status === 404) throw new GitHubError('missing');
  if (res?.ok) return { ...(await res.json()), tz: timeZone() };
  return newestCommits(login);
}

export async function newestCommits(login, year = 2026) {
  const owned = await get(`/users/${encodeURIComponent(login)}/repos?per_page=100&sort=pushed`);
  const info = Object.fromEntries(owned.map((r) => [r.full_name, r]));
  const q = encodeURIComponent(`author:${login} author-date:${year}-01-01..${year}-12-31`);
  const found = [];
  let total = 0;

  for (let page = 1; page <= PAGES; page++) {
    const res = await get(`/search/commits?q=${q}&sort=author-date&per_page=100&page=${page}`);
    total = res.total_count;
    found.push(...res.items);
    if (found.length >= total || !res.items.length) break;
  }

  // copies of a repo repeat its commits, so keep each one once, in your own repo if you have it
  const unique = new Map();
  for (const c of found) if (!unique.has(c.sha) || info[c.repository.full_name]) unique.set(c.sha, c);
  const commits = [...unique.values()];

  const repos = {};
  for (const { repository: r } of commits) {
    const own = info[r.full_name];
    repos[r.full_name] ??= {
      name: r.name,
      about: r.description,
      langs: own?.language ? { [own.language]: 0 } : {},
      private: false,
      mine: r.owner.login.toLowerCase() === login.toLowerCase(),
      since: own?.created_at.slice(0, 10),
      isNew: own?.created_at.startsWith(`${year}`) ?? false,
    };
  }
  for (const { repository: r } of commits)
    for (const lang of Object.keys(repos[r.full_name].langs)) repos[r.full_name].langs[lang]++;

  return {
    login,
    tz: timeZone(),
    partial: total > found.length,
    repos,
    commits: commits.map((c) => [c.commit.author.date, c.repository.full_name, null, null, c.commit.message]),
  };
}

export async function privateYear() {
  const res = await fetch('/api/year');
  if (!res.ok) throw new GitHubError(res.status === 401 ? 'signin' : 'offline');
  return { ...(await res.json()), tz: timeZone() };
}
