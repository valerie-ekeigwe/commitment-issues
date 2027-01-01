import { cookie, readCookie } from './_session.js';

const SINCE = '2026-01-01T00:00:00Z';
const UNTIL = '2027-01-01T12:00:00Z';

const REPOS = `query($after: String) {
  viewer {
    id login
    repositories(first: 50, after: $after, orderBy: {field: PUSHED_AT, direction: DESC},
      affiliations: [OWNER, COLLABORATOR, ORGANIZATION_MEMBER],
      ownerAffiliations: [OWNER, COLLABORATOR, ORGANIZATION_MEMBER]) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id nameWithOwner name description isPrivate createdAt pushedAt viewerPermission
        languages(first: 5, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name } } }
      }
    }
  }
}`;

const COMMIT = 'nodes { oid authoredDate additions deletions messageHeadline }';
const MINE = 'author: {id: $me}, since: $since, until: $until';

const HISTORY = `query($repo: ID!, $me: ID!, $since: GitTimestamp!, $until: GitTimestamp!, $after: String, $branches: Boolean!) {
  node(id: $repo) { ... on Repository {
    defaultBranchRef { target { ... on Commit {
      history(first: 100, after: $after, ${MINE}) { pageInfo { hasNextPage endCursor } ${COMMIT} }
    } } }
    refs(refPrefix: "refs/heads/", first: 10) @include(if: $branches) {
      nodes { name target { ... on Commit { history(first: 100, ${MINE}) { ${COMMIT} } } } }
    }
  } }
}`;

async function ask(token, query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (!res.ok || !body.data) throw new Error('GitHub said no');
  return body.data;
}

export async function collect(token) {
  let me;
  let after = null;
  const pushed = [];
  do {
    const { viewer } = await ask(token, REPOS, { after });
    me = viewer;
    const fresh = viewer.repositories.nodes.filter((r) => r.pushedAt >= SINCE);
    pushed.push(...fresh);
    const more =
      fresh.length === viewer.repositories.nodes.length && viewer.repositories.pageInfo.hasNextPage;
    after = more ? viewer.repositories.pageInfo.endCursor : null;
  } while (after && pushed.length < 150);

  const repos = {};
  const commits = [];
  for (let i = 0; i < pushed.length; i += 8) {
    await Promise.all(
      pushed.slice(i, i + 8).map(async (r) => {
        const seen = new Map();
        const keep = (history) => history?.nodes.forEach((c) => seen.set(c.oid, c));
        let after = null;
        let first = true;
        do {
          const vars = { repo: r.id, me: me.id, since: SINCE, until: UNTIL, after, branches: first };
          const { node } = await ask(token, HISTORY, vars);
          const main = node?.defaultBranchRef?.target.history;
          keep(main);
          for (const ref of node?.refs?.nodes || []) if (ref.name !== 'gh-pages') keep(ref.target.history);
          after = main?.pageInfo.hasNextPage ? main.pageInfo.endCursor : null;
          first = false;
        } while (after && seen.size < 3000);
        if (!seen.size) return;
        repos[r.nameWithOwner] = {
          name: r.name,
          about: r.description,
          langs: Object.fromEntries(r.languages.edges.map((e) => [e.node.name, e.size])),
          private: r.isPrivate,
          mine: r.nameWithOwner.startsWith(me.login + '/'),
          since: r.createdAt.slice(0, 10),
          isNew: r.createdAt.startsWith('2026'),
        };
        for (const c of seen.values())
          commits.push([c.authoredDate, r.nameWithOwner, c.additions, c.deletions, c.messageHeadline]);
      }),
    );
  }
  return { login: me.login, repos, commits };
}

export default async function year(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const session = readCookie(req, 'ci_session');
  if (!session || session.until < Date.now()) return res.status(401).json({ error: 'signin' });
  try {
    const data = await collect(session.token);
    res.setHeader('Set-Cookie', cookie('ci_session', '', 0));
    res.status(200).json(data);
  } catch {
    res.status(502).json({ error: 'github' });
  }
}
