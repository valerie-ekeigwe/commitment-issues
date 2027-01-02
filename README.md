# Valerie is seeing someone

**My entry for the [DEV New Year Challenge](https://dev.to/challenges/new-year-2026-12-30), Build Your 2026 Archive, with Solana.**

### My year: [commitmentissues.vercel.app/valerie](https://commitmentissues.vercel.app/valerie)

### Yours: [commitmentissues.vercel.app](https://commitmentissues.vercel.app)

![Six screens from my session](docs/session.jpg)

I started a lot of things in 2026 and finished almost none of them, so I went to therapy about it. My therapist is the spy from Commitment Issues. He's an engineer, so he reads my git log and asks about my dating life. He brings up the 67 minutes between my last commit to one project and my first commit to the next, the 159 days I pushed nothing, and the four projects I put on GitHub at 1:38 AM on Christmas.

He keeps my year in a filing cabinet with three drawers.

- **GitHub** has every commit, the projects I left and the 159 days
- **Music** is my Apple Music Replay. Nine number one artists in eleven months, and 2,875 minutes of music while GitHub got nothing
- **LinkedIn** is where he finds out I had three jobs

He ticks off signs I'm an avoidant as he goes. By the last drawer he has all six. Then I undo the buttons on his coat and he tells me I'm anxious avoidant, except it depends which project I'm with.

The times and counts come from my real commits in `demo/valerie.json`. The music is in `valerie/taste.js`, copied from my Replay for January to November. The answers are mine.

Then there's **Commitment Issues**, which does it for your GitHub. Type your username and it turns your commits into a story you tap through. You find out your attachment style, your GitHub's age and which project still misses you, then you get your open issues for 2027. Things you built that never made it to GitHub can go in too.

![Six screens from my year in Commitment Issues](docs/screens.jpg)

## The Solana part

**On my page you vote.** I have eight things open and I'd pick the easy one, so everyone who reads my session picks for me. I run the site, so if I kept the votes I could lose a few. Each vote is a memo on Solana, signed by the site, and nobody can delete one, me included. Your browser reads them straight from Solana, checks every signature and counts them itself. On January 31 I start on the winner.

**In Commitment Issues you promise.** Anyone can make a New Year's promise. The problem is that by March you can pretend you never did.

When you promise to close an issue, the site writes a fingerprint of that promise to Solana with the date. Your link opens a page that reads the fingerprint straight from Solana, checks it still matches, then reads your 2027 commits and tells you if you kept it. I can't change it and neither can you.

Send the link to a friend and they can sign as your witness. Their name is scrambled before it goes on Solana and only someone with the link can read it. That's how the page remembers them without a database.

Only the fingerprint goes on chain, so your name and your promise stay off it. You sign in with GitHub first, so nobody can promise for you. There is no wallet to connect and nothing to pay. It runs on devnet, which gets reset now and then, so a real launch would move to mainnet.

## Where things are

- `valerie/` is my session. `session.js` has the screens, `cabinet.js` is the drawers, `music.js` and `work.js` are what's in them, `notes.js` is his list, `changes.js` gets you from one drawer to the next, `git.js` reads my commits and `vote.js` is the homework. It runs on the same player as the app
- `src/data/votes.js` counts the votes and `api/vote.js` writes them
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
