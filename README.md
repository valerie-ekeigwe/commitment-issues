# Commitment Issues

Type your GitHub name and find out what you did in 2026, and when you disappeared.

It turns your commits into a story you tap through. You find out your attachment style, your GitHub's age and which project still misses you, then you get your open issues for 2027. Things you built that never made it to GitHub can go in too.

## The Solana part

Anyone can make a New Year's promise. The problem is that by March you can pretend you never did.

When you promise to close an issue, the site writes a fingerprint of that promise to Solana with the date. Your link opens a page that reads the fingerprint straight from Solana, checks it still matches, then reads your 2027 commits and tells you if you kept it. I can't change it and neither can you.

Only the fingerprint goes on chain, so your name and your promise stay off it. There is no wallet to connect and nothing to pay. It runs on devnet, which gets reset now and then, so a real launch would move to mainnet.

## Where things are

- `src/data/engine.js` turns commits into gaps, streaks, projects and a character
- `src/data/love.js` works out your attachment style, your GitHub's age and your ex
- `src/data/promises.js` has the promises, the fingerprint and the checks
- `src/story/pages/` has one file per screen
- `src/story/flow.js` turns each screen into the next one
- `api/promise.js` writes to Solana
- `api/login.js`, `callback.js` and `year.js` are for private repos

Public years are read in your browser. Private repos need you to sign in with GitHub. The sign-in sits in an encrypted cookie for ten minutes at most, and there is no database.

## Run it

```
npm install
npm test
npx vercel dev
```

Looking up public accounts needs no setup. For the rest, copy `.env.example`:

- `SOLANA_KEY` comes from `npm run wallet`. Top the address up at faucet.solana.com, on devnet
- `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` come from a GitHub App with read access to Contents and Metadata, and `/api/callback` as its callback
- `SESSION_SECRET` is any long random string
- `SITE_URL` is where the site lives, with no slash at the end
