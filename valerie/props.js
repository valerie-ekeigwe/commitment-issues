import { $, animate, slideIn } from '../src/lib/dom.js';
import { ART } from '../src/art/characters.js';

const DARK = '#14100F';
const CREAM = '#FFE9E2';

// same coat. he put his glasses on and brought a notepad
const GLASSES = `<g fill="none" stroke="#F4502F" stroke-width="10" stroke-linecap="round"><circle cx="162" cy="292" r="36"/><circle cx="228" cy="292" r="36"/><path d="M126 288 L108 278 M264 288 L282 278"/></g>`;
const NOTES = `<g stroke="${DARK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" transform="rotate(-5 195 510)"><path d="M118 426 H272 V612 H118 Z" fill="#FFC24A"/><path d="M132 446 H258 V598 H132 Z" fill="${CREAM}"/><path d="M168 412 H222 V444 H168 Z" fill="#FF9DBB"/><path d="M150 480 H238 M150 508 H238 M150 536 H206" fill="none"/><path d="M104 528 C92 536 94 562 112 566 L140 560 C150 552 146 532 134 528 Z M286 528 C298 536 296 562 278 566 L250 560 C240 552 244 532 256 528 Z" fill="#FFB8CC"/></g>`;
export const therapist = `<svg data-fit aria-hidden="true"><g>${ART.front}${GLASSES}${NOTES}</g></svg>`;

export const reply = (text) => `<div class="reply"><p>Valerie</p><q>${text}</q></div>`;
// he asks, she takes a second, then he says something back
export const talk = (el) => {
  const answer = $('.reply', el);
  const back = $('.back', el);
  if (answer) animate(answer, slideIn(-60, 0), 360, 'ease-out', 1000);
  if (back) animate(back, [{ opacity: 0 }, { opacity: 1 }], 260, 'ease-out', answer ? 2500 : 1100);
};

const sleepy = (x, y, r) => `
  <circle cx="${x}" cy="${y}" r="${r}" fill="#FFF" stroke="none"/>
  <circle cx="${x + r * 0.18}" cy="${y + r * 0.16}" r="${r * 0.4}" fill="${DARK}" stroke="none"/>
  <path d="M${x - r} ${y} A${r} ${r} 0 0 1 ${x + r} ${y} Z" fill="#3A52EE" stroke-width="3"/>`;
const drawn = (box, inside, name) =>
  `<svg class="${name}" viewBox="${box}" aria-hidden="true"><g stroke="${DARK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${inside}</g></svg>`;

// the wheels are his eyes
export const cassette = (color = '#FFC24A', label = '') =>
  drawn(
    '0 0 390 250',
    `<path d="M21 4 H369 Q386 4 386 21 V229 Q386 246 369 246 H21 Q4 246 4 229 V21 Q4 4 21 4 Z" fill="${color}"/>
    <path d="M35 28 H355 V178 H35 Z" fill="${CREAM}"/><path d="M35 66 H355"/>
    <text x="195" y="57" text-anchor="middle" font-size="25" fill="${DARK}" stroke="none">${label}</text>
    <rect x="83" y="88" width="224" height="76" rx="38" fill="${DARK}"/>
    <path d="M85 246 L105 198 H285 L305 246 Z" fill="#FFB38A"/>
    <circle cx="31" cy="222" r="6" fill="${CREAM}"/><circle cx="359" cy="222" r="6" fill="${CREAM}"/>
    <g class="ey">${sleepy(133, 126, 28)}${sleepy(257, 126, 28)}</g>`,
    'cassette',
  );

export const telly = (color) =>
  drawn(
    '0 0 200 200',
    `<path d="M78 48 L50 8 M122 48 L150 8"/><path d="M52 172 L40 194 M148 172 L160 194"/>
    <rect x="8" y="48" width="184" height="126" rx="16" fill="${color}"/><rect x="24" y="62" width="152" height="98" rx="10" fill="${CREAM}"/>
    <g class="ey">${sleepy(80, 108, 17)}${sleepy(122, 108, 17)}</g>`,
    'telly',
  );

export const projector = drawn(
  '0 0 250 330',
  `<path d="M74 190 L44 326 M168 190 L198 326" stroke="#8F87A8" stroke-width="12"/>
  <circle cx="74" cy="60" r="54" fill="#7A3FC4"/><circle cx="74" cy="60" r="18" fill="${CREAM}"/>
  <circle cx="180" cy="48" r="42" fill="#7A3FC4"/><circle cx="180" cy="48" r="15" fill="${CREAM}"/>
  <rect x="24" y="104" width="172" height="130" rx="14" fill="#F4502F"/><rect x="194" y="142" width="36" height="58" rx="4" fill="${CREAM}"/>
  <g class="ey">${sleepy(84, 164, 19)}${sleepy(130, 164, 19)}</g>`,
  'projector',
);
