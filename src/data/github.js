const API = 'https://api.github.com';
const PAGES = 5;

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

export async function publicYear(login, year = 2026) {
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

  const repos = {};
  for (const { repository: r } of found) {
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
  for (const { repository: r } of found)
    for (const lang of Object.keys(repos[r.full_name].langs)) repos[r.full_name].langs[lang]++;

  return {
    login,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    partial: total > found.length,
    repos,
    commits: found.map((c) => [c.commit.author.date, c.repository.full_name, null, null, c.commit.message]),
  };
}

export async function privateYear() {
  const res = await fetch('/api/year');
  if (!res.ok) throw new GitHubError(res.status === 401 ? 'signin' : 'offline');
  return { ...(await res.json()), tz: Intl.DateTimeFormat().resolvedOptions().timeZone };
}
