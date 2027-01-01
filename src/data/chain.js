const RPC = 'https://api.devnet.solana.com';

export const explorer = (signature) => `https://explorer.solana.com/tx/${signature}?cluster=devnet`;

// asks Solana directly, so you don't have to trust this site
export async function readMemo(signature) {
  const res = await fetch(RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'getTransaction',
      params: [
        signature,
        { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0, commitment: 'confirmed' },
      ],
    }),
  });
  if (!res.ok) throw new Error('offline');
  const { result } = await res.json();
  if (!result || result.meta?.err) return null;
  const memos = (result.meta.logMessages || []).join('\n');
  return { memos, when: result.blockTime * 1000 };
}
