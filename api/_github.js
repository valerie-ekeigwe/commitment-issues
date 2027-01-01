const SINCE = '2026-01-01T00:00:00Z';
const UNTIL = '2027-01-01T12:00:00Z';
const MOST_REPOS = 150;
const MOST_IN_ONE_REPO = 2000;
const AT_ONCE = 10;
const TIME = 45000;

const REPO = `id nameWithOwner name description isPrivate createdAt pushedAt owner { login }
  languages(first: 5, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name } } }`;

// repos you committed to, including other people's, then your own in case the work is on a branch
const person = (who, filter) => `query($login: String!) {
  ${who} {
    id login
    contributionsCollection(from: "${SINCE}", to: "2026-12-31T23:59:59Z") {
      commitContributionsByRepository(maxRepositories: 100) { repository { ${REPO} } }
    }
    repositories(first: 100, ${filter} orderBy: {field: PUSHED_AT, direction: DESC}) { nodes { ${REPO} } }
  }
}`;
const SOMEONE = person('user(login: $login)', 'privacy: PUBLIC, ownerAffiliations: [OWNER],');
const ME = person(
  'viewer',
  `affiliations: [OWNER, COLLABORATOR, ORGANIZATION_MEMBER],
   ownerAffiliations: [OWNER, COLLABORATOR, ORGANIZATION_MEMBER],`,
).replace('($login: String!)', '');

const history = (lines) => `query($repo: ID!, $me: ID!, $after: String, $size: Int!, $branches: Boolean!) {
  node(id: $repo) { ... on Repository {
    defaultBranchRef { target { ... on Commit {
      history(first: $size, after: $after, author: {id: $me}, since: "${SINCE}", until: "${UNTIL}") {
        pageInfo { hasNextPage endCursor }
        nodes { oid authoredDate committedDate messageHeadline ${lines} }
      }
    } } }
    refs(refPrefix: "refs/heads/", first: 10) @include(if: $branches) {
      nodes { name target { ... on Commit {
        history(first: 30, author: {id: $me}, since: "${SINCE}", until: "${UNTIL}") {
          nodes { oid authoredDate committedDate messageHeadline ${lines} }
        }
      } } }
    }
  } }
}`;
const WITH_LINES = history('additions deletions');
const WITHOUT_LINES = history('');

async function ask(token, query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'commitment-issues',
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(20000),
  });
  const body = await res.json();
  if (body.errors?.some((e) => e.type === 'NOT_FOUND')) throw new Error('missing');
  if (!res.ok || !body.data)
    throw new Error(body.errors?.[0]?.message || body.message || `GitHub ${res.status}`);
  return body.data;
}

// counting lines is slow in huge repos, so try again without them before giving up
async function onePage(token, variables) {
  try {
    return await ask(token, WITH_LINES, { ...variables, size: 100 });
  } catch {
    return ask(token, WITHOUT_LINES, { ...variables, size: 50, branches: false });
  }
}

async function readRepo(token, repo, me, stopAt) {
  const seen = new Map();
  const keep = (list) => list?.nodes?.forEach((c) => c && seen.set(c.oid, c));
  let after = null;
  let branches = repo.owner.login === me.login;
  do {
    const { node } = await onePage(token, { repo: repo.id, me: me.id, after, branches });
    const main = node?.defaultBranchRef?.target?.history;
    keep(main);
    for (const ref of node?.refs?.nodes || []) if (ref.name !== 'gh-pages') keep(ref.target?.history);
    after = main?.pageInfo.hasNextPage ? main.pageInfo.endCursor : null;
    branches = false;
  } while (after && seen.size < MOST_IN_ONE_REPO && Date.now() < stopAt);
  return { commits: [...seen.values()], cutShort: !!after };
}

// with a login it reads that person's public repos. without one it reads whoever the token belongs to
export async function collect(token, login) {
  const stopAt = Date.now() + TIME;
  const data = await ask(token, login ? SOMEONE : ME, login ? { login } : {});
  const me = login ? data.user : data.viewer;
  const found = new Map();
  for (const { repository: r } of me.contributionsCollection?.commitContributionsByRepository || [])
    if (r) found.set(r.id, r);
  for (const r of me.repositories.nodes) if (r && r.pushedAt >= SINCE) found.set(r.id, r);
  const list = [...found.values()].filter((r) => !login || !r.isPrivate);
  const queue = list.slice(0, MOST_REPOS);

  const repos = {};
  const commits = new Map();
  let partial = list.length > queue.length;
  let readFrom = '';
  const worker = async () => {
    for (let r = queue.shift(); r; r = queue.shift()) {
      if (Date.now() > stopAt) {
        partial = true;
        return;
      }
      try {
        const { commits: mine, cutShort } = await readRepo(token, r, me, stopAt);
        // GitHub searches by when a commit was last changed, so old rebased ones come back too
        const fresh = mine.filter((c) => !commits.has(c.oid) && c.authoredDate >= SINCE);
        if (!fresh.length) continue;
        for (const c of fresh)
          commits.set(c.oid, [
            c.authoredDate,
            r.nameWithOwner,
            c.additions ?? null,
            c.deletions ?? null,
            c.messageHeadline,
          ]);
        if (cutShort) {
          partial = true;
          const oldest = mine.map((c) => c.committedDate).sort()[0];
          if (oldest > readFrom) readFrom = oldest;
        }
        repos[r.nameWithOwner] = {
          name: r.name,
          about: r.description,
          langs: Object.fromEntries((r.languages?.edges || []).map((e) => [e.node.name, e.size])),
          private: r.isPrivate,
          mine: r.owner.login === me.login,
          since: r.createdAt.slice(0, 10),
          isNew: r.createdAt.startsWith('2026'),
        };
      } catch (error) {
        partial = true;
        console.error('skipped a repo:', error.message);
      }
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));

  // if a repo was too big to finish, start everyone at the same date so no gap is made up
  const kept = [...commits.values()].filter(([at]) => at >= readFrom);
  if (!kept.length && partial) throw new Error('read nothing');
  return { login: me.login, partial, repos, commits: kept };
}
