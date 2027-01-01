# Commitment Issues

**My entry for the [DEV New Year Challenge](https://dev.to/challenges/new-year-2026-12-30), Build Your 2026 Archive, with Solana.**

### [commitmentissues.vercel.app](https://commitmentissues.vercel.app)

Type your GitHub name and find out what you did in 2026, and when you disappeared. I disappeared for 159 days, which is where the name comes from. Type `valerie-ekeigwe` to see mine.

![Six screens from my year](docs/screens.jpg)

It turns your commits into a story you tap through. You find out your attachment style, your GitHub's age and which project still misses you, then you get your open issues for 2027. Things you built that never made it to GitHub can go in too.

If you were gone for a month or more, it asks where you were. Mine came from my LinkedIn. GitHub says I did nothing from June to November, and I actually had three jobs and a club to run. I also posted there once all year, so that got its own screen.

## The Solana part

Anyone can make a New Year's promise. The problem is that by March you can pretend you never did.

When you promise to close an issue, the site writes a fingerprint of that promise to Solana with the date. Your link opens a page that reads the fingerprint straight from Solana, checks it still matches, then reads your 2027 commits and tells you if you kept it. I can't change it and neither can you.

Send the link to a friend and they can sign as your witness. Their name is scrambled before it goes on Solana and only someone with the link can read it. That's how the page remembers them without a database.

Only the fingerprint goes on chain, so your name and your promise stay off it. You sign in with GitHub first, so nobody can promise for you. There is no wallet to connect and nothing to pay. It runs on devnet, which gets reset now and then, so a real launch would move to mainnet.

## Where things are

- `src/data/engine.js` turns commits into gaps, streaks, projects and a character
- `src/data/love.js` works out your attachment style, your GitHub's age and your ex
- `src/data/dating.js` finds your type on paper, your bombshell and everyone you were seeing on the side
- `src/data/witness.js` hides a witness's name and finds it again
- `src/data/promises.js` has the promises, the fingerprint and the checks
- `src/story/pages/` has one file per screen
- `src/story/flow.js` turns each screen into the next one
- `api/public.js` reads anyone's public year
- `api/login.js`, `callback.js` and `year.js` are for private repos
- `api/_github.js` is the part that talks to GitHub
- `api/promise.js` writes to Solana

## Your data

There is no database. Public years come from a token that can only see public repos, and Vercel keeps each answer for a day. If that token runs out, your browser asks GitHub itself.

For private repos you sign in on GitHub and pick which ones it can read. The sign-in sits in an encrypted cookie for ten minutes at most and is deleted as soon as your year is read, and GitHub is told to cancel it. That part only ever asks GitHub about whoever signed in, so nobody can open someone else's.

The sounds are real paper and cloth, recorded by [Kenney](https://kenney.nl) and people on OpenGameArt and given away for free (CC0).

## Run it

```
npm install
npm test
npx vercel dev
```

It works with no setup, but only reads your newest 900 public commits. For everything else, copy `.env.example`:

- `GITHUB_TOKEN` is a fine-grained token with public repositories, read-only
- `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` come from a GitHub App that can read Contents and Metadata. Its callback is `/api/callback`, and "Request user authorization during installation" is on

The Solana test wallet is made from the client secret, so it needs no key of its own. Open `/api/promise` to see its address and balance. Top it up once at faucet.solana.com. One test SOL pays for about 200,000 promises.
