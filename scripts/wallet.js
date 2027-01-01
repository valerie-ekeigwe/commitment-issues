// makes a test wallet. keep the key in .env and in Vercel, never in the repo
import { generateKeyPairSync } from 'node:crypto';
import { createKeyPairSignerFromBytes } from '@solana/kit';

const { privateKey, publicKey } = generateKeyPairSync('ed25519');
const secret = privateKey.export({ format: 'der', type: 'pkcs8' }).subarray(-32);
const open = publicKey.export({ format: 'der', type: 'spki' }).subarray(-32);
const bytes = Uint8Array.from([...secret, ...open]);
const { address } = await createKeyPairSignerFromBytes(bytes);

console.log(`Address, for faucet.solana.com:\n${address}\n\nSOLANA_KEY=[${bytes}]`);
