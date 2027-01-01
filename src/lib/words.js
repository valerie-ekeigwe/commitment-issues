const SAFE = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export const esc = (text) => text.replace(/[&<>"]/g, (c) => SAFE[c]);
export const short = (text, most) => (text.length > most ? text.slice(0, most - 1).trim() + '…' : text);
export const number = (n) => n.toLocaleString('en-CA');
export const many = (n, word) => `${number(n)} ${word}${n === 1 ? '' : 's'}`;

export const day = (iso, month = 'long') =>
  new Date(iso.slice(0, 10) + 'T12:00').toLocaleDateString('en-CA', { month, day: 'numeric' });

export function clock(at) {
  const h = +at.slice(11, 13);
  return `${h % 12 || 12}:${at.slice(14, 16)}\u00a0${h < 12 ? 'AM' : 'PM'}`;
}

// same scatter every time, so nothing jumps when a page redraws
export const scatter = (i) => (((Math.sin(i * 127.1) * 43758.5453) % 1) + 1) % 1;
export const times = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join('');
