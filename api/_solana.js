import {
  appendTransactionMessageInstruction,
  createKeyPairSignerFromPrivateKeyBytes,
  createSolanaRpc,
  createTransactionMessage,
  getBase64EncodedWireTransaction,
  getSignatureFromTransaction,
  lamports,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
} from '@solana/kit';
import { keyFor } from './_session.js';
import { getAddMemoInstruction, LEGACY_MEMO_PROGRAM_ADDRESS_V3 } from '@solana-program/memo';

const RPC = 'https://api.devnet.solana.com';
const SOL = 1_000_000_000n;
const LOW = SOL / 100n;

const connect = () => createSolanaRpc(process.env.SOLANA_RPC || RPC);
const getSigner = () =>
  createKeyPairSignerFromPrivateKeyBytes(new Uint8Array(keyFor('solana devnet wallet')));
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

export async function signMemo(memo, signer, blockhash) {
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (m) => setTransactionMessageFeePayerSigner(signer, m),
    (m) => setTransactionMessageLifetimeUsingBlockhash(blockhash, m),
    (m) =>
      appendTransactionMessageInstruction(
        getAddMemoInstruction({ memo }, { programAddress: LEGACY_MEMO_PROGRAM_ADDRESS_V3 }),
        m,
      ),
  );
  return signTransactionMessageWithSigners(message);
}

export async function wallet() {
  const { address } = await getSigner();
  const { value } = await connect().getBalance(address).send();
  return { address, sol: Number(value) / Number(SOL), network: 'devnet' };
}

// devnet SOL is free, so the wallet asks for more when it runs low
async function topUp(rpc, address) {
  const { value: balance } = await rpc.getBalance(address).send();
  if (balance > LOW) return;
  await rpc.requestAirdrop(address, lamports(SOL)).send();
  for (let i = 0; i < 15; i++) {
    await sleep(800);
    if ((await rpc.getBalance(address).send()).value > LOW) return;
  }
  throw new Error(`${address} is empty`);
}

export async function writeMemo(memo) {
  const rpc = connect();
  const signer = await getSigner();
  await topUp(rpc, signer.address);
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
