import {
  appendTransactionMessageInstruction,
  createKeyPairSignerFromBytes,
  createSolanaRpc,
  createTransactionMessage,
  getBase64EncodedWireTransaction,
  getSignatureFromTransaction,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
} from '@solana/kit';
import { getAddMemoInstruction, LEGACY_MEMO_PROGRAM_ADDRESS_V3 } from '@solana-program/memo';

const RPC = 'https://api.devnet.solana.com';
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

export async function signMemo(memo, signer, blockhash) {
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (m) => setTransactionMessageFeePayerSigner(signer, m),
    (m) => setTransactionMessageLifetimeUsingBlockhash(blockhash, m),
    (m) => appendTransactionMessageInstruction(getAddMemoInstruction({ memo }, { programAddress: LEGACY_MEMO_PROGRAM_ADDRESS_V3 }), m),
  );
  return signTransactionMessageWithSigners(message);
}

export async function writeMemo(memo) {
  const rpc = createSolanaRpc(process.env.SOLANA_RPC || RPC);
  const signer = await createKeyPairSignerFromBytes(new Uint8Array(JSON.parse(process.env.SOLANA_KEY)));
  const { value: blockhash } = await rpc.getLatestBlockhash().send();
  const transaction = await signMemo(memo, signer, blockhash);
  const signature = getSignatureFromTransaction(transaction);
  await rpc.sendTransaction(getBase64EncodedWireTransaction(transaction), { encoding: 'base64' }).send();

  for (let i = 0; i < 20; i++) {
    const { value } = await rpc.getSignatureStatuses([signature]).send();
    const status = value[0];
    if (status?.err) throw new Error('Solana refused it');
    if (['confirmed', 'finalized'].includes(status?.confirmationStatus)) return signature;
    await sleep(600);
  }
  throw new Error('Solana took too long');
}
