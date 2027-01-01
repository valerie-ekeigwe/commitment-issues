import {
  AccountRole,
  appendTransactionMessageInstruction,
  createKeyPairSignerFromPrivateKeyBytes,
  createSolanaRpc,
  createTransactionMessage,
  getBase64EncodedWireTransaction,
  getSignatureFromTransaction,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
} from '@solana/kit';
import { keyFor } from './_session.js';
import { getAddMemoInstruction, LEGACY_MEMO_PROGRAM_ADDRESS_V3 } from '@solana-program/memo';

const RPC = 'https://api.devnet.solana.com';
const SOL = 1_000_000_000n;

const connect = () => createSolanaRpc(process.env.SOLANA_RPC || RPC);
const getSigner = () =>
  createKeyPairSignerFromPrivateKeyBytes(new Uint8Array(keyFor('solana devnet wallet')));
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// sends nothing to ourselves, with the tag attached. it's how solana lets you find a transaction later
const tagged = (signer, tag) => ({
  programAddress: '11111111111111111111111111111111',
  accounts: [
    { address: signer.address, role: AccountRole.WRITABLE_SIGNER, signer },
    { address: signer.address, role: AccountRole.WRITABLE },
    { address: tag, role: AccountRole.READONLY },
  ],
  data: new Uint8Array([2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
});

export async function signMemo(memo, signer, blockhash, tag) {
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (m) => setTransactionMessageFeePayerSigner(signer, m),
    (m) => setTransactionMessageLifetimeUsingBlockhash(blockhash, m),
    (m) =>
      appendTransactionMessageInstruction(
        getAddMemoInstruction({ memo }, { programAddress: LEGACY_MEMO_PROGRAM_ADDRESS_V3 }),
        m,
      ),
    (m) => (tag ? appendTransactionMessageInstruction(tagged(signer, tag), m) : m),
  );
  return signTransactionMessageWithSigners(message);
}

// proves a vote came from this site, since anybody can write a memo
export async function signText(text) {
  const { keyPair } = await getSigner();
  const signed = await crypto.subtle.sign('Ed25519', keyPair.privateKey, new TextEncoder().encode(text));
  return Buffer.from(signed).toString('base64url');
}

export async function wallet() {
  const { address } = await getSigner();
  const { value } = await connect().getBalance(address).send();
  return { address, sol: Number(value) / Number(SOL), network: 'devnet' };
}

export async function writeMemo(memo, tag) {
  const rpc = connect();
  const signer = await getSigner();
  const { value: blockhash } = await rpc.getLatestBlockhash().send();
  const transaction = await signMemo(memo, signer, blockhash, tag);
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
