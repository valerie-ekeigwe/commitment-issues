// a witness signs your promise. their name goes on solana scrambled, and only the promise link can read it

const PREFIX = 'commitment-issues:witness:';
const LETTERS = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export const MOST_WITNESSES = 3;

const bytes = (text) => new TextEncoder().encode(text);
export const hash = async (text) => new Uint8Array(await crypto.subtle.digest('SHA-256', bytes(text)));

// how solana writes addresses
export function base58(list) {
  let n = list.reduce((sum, b) => sum * 256n + BigInt(b), 0n);
  let text = '';
  while (n > 0n) {
    text = LETTERS[Number(n % 58n)] + text;
    n /= 58n;
  }
  for (const b of list) {
    if (b) break;
    text = '1' + text;
  }
  return text;
}

// an address nobody owns. every witness for this promise gets tagged with it so we can find them again
export const witnessAddress = async (promise) => base58(await hash('address ' + promise.salt));

const keyFor = async (promise) =>
  crypto.subtle.importKey('raw', await hash('name ' + promise.salt), 'AES-GCM', false, [
    'encrypt',
    'decrypt',
  ]);

const lock = (promise, iv) => ({ name: 'AES-GCM', iv, additionalData: bytes(promise.signature) });

export async function hideName(promise, login) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const hidden = await crypto.subtle.encrypt(lock(promise, iv), await keyFor(promise), bytes(login));
  return PREFIX + btoa(String.fromCharCode(...iv, ...new Uint8Array(hidden)));
}

export async function readName(promise, memo) {
  const found = memo?.match(/commitment-issues:witness:([A-Za-z0-9+/=]+)/);
  if (!found) return null;
  try {
    const raw = Uint8Array.from(atob(found[1]), (c) => c.charCodeAt(0));
    const name = await crypto.subtle.decrypt(
      lock(promise, raw.slice(0, 12)),
      await keyFor(promise),
      raw.slice(12),
    );
    return new TextDecoder().decode(name);
  } catch {
    return null;
  }
}
