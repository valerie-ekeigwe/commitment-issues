// people vote on what i finish first. i run the site, so the votes live somewhere i can't edit
import { ask } from './chain.js';
import { base58, hash } from './witness.js';

export const CHOICES = ['buddy', 'darkroom', 'huddle', 'shelfie', 'still', 'kobo', 'bookmark', 'pandem'];
// midnight in toronto at the end of january 31
export const CLOSES = Date.parse('2027-02-01T05:00:00Z');

const WALLET = 'ECk92ptWr7TT4G8Er4Wwjb66h4py37nwyyMh9Y1xqLZM';
const LETTERS = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const PAGE = 1000;

export const ballotBox = async () => base58(await hash('what valerie commits to next'));
export const ballot = (choice, id) => `valerie:next:${choice}:${id}`;

function fromBase58(text) {
  let n = [...text].reduce((sum, c) => sum * 58n + BigInt(LETTERS.indexOf(c)), 0n);
  const list = new Uint8Array(32);
  for (let i = 31; i >= 0; i--) {
    list[i] = Number(n & 255n);
    n >>= 8n;
  }
  return list;
}

const fromBase64 = (text) =>
  Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function everyMemo() {
  const box = await ballotBox();
  const all = [];
  let before;
  for (;;) {
    const params = { limit: PAGE, before, commitment: 'confirmed' };
    const page = (await ask('getSignaturesForAddress', [box, params])) || [];
    all.push(...page);
    if (page.length < PAGE) return all;
    before = page.at(-1).signature;
  }
}

// reads every vote straight from solana, and throws out repeats and anything this site didn't sign
export async function countVotes(wallet = WALLET) {
  const key = await crypto.subtle.importKey('raw', fromBase58(wallet), 'Ed25519', false, ['verify']);
  const votes = Object.fromEntries(CHOICES.map((c) => [c, 0]));
  const seen = new Set();
  for (const { memo, err, blockTime } of await everyMemo()) {
    const found = !err && memo?.match(/valerie:next:([a-z]+):([0-9a-f]{16}):([\w-]{86})/);
    if (!found || blockTime * 1000 >= CLOSES) continue;
    const [, choice, id, signed] = found;
    if (!CHOICES.includes(choice) || seen.has(id)) continue;
    const text = new TextEncoder().encode(ballot(choice, id));
    if (!(await crypto.subtle.verify('Ed25519', key, fromBase64(signed), text))) continue;
    seen.add(id);
    votes[choice]++;
  }
  return votes;
}
