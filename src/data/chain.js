import { readName, witnessAddress } from './witness.js';

const RPC = 'https://api.devnet.solana.com';

// asks Solana directly, so you don't have to trust this site
export async function ask(method, params) {
  const res = await fetch(RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  if (!res.ok) throw new Error('offline');
  return (await res.json()).result;
}

export async function readMemo(signature) {
  const result = await ask('getTransaction', [
    signature,
    { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0, commitment: 'confirmed' },
  ]);
  if (!result || result.meta?.err) return null;
  return {
    memos: (result.meta.logMessages || []).join('\n'),
    when: result.blockTime * 1000,
    payer: result.transaction.message.accountKeys[0].pubkey,
  };
}

// only counts the ones our own wallet paid for, since anybody can write to solana
export async function findWitnesses(promise, wallet) {
  const address = await witnessAddress(promise);
  const list = await ask('getSignaturesForAddress', [address, { limit: 10, commitment: 'confirmed' }]);
  const witnesses = [];
  for (const { signature, err } of (list || []).reverse()) {
    if (err) continue;
    const memo = await readMemo(signature);
    if (memo?.payer !== wallet) continue;
    const login = await readName(promise, memo.memos);
    if (login && !witnesses.some((w) => w.login === login)) witnesses.push({ login, when: memo.when });
  }
  return witnesses;
}
