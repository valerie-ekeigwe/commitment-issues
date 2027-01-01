// the coat, up close. two halves that meet in the middle of the screen
const LEFT =
  '<path d="M-400 -10 L249 -10 L249 910 L-400 910 Z" fill="#3A52EE"></path><path d="M249 330 L90 -10 L44 220 L118 240 Z" fill="#5F74FF"></path><path d="M-400 590 L249 600 L249 668 L-400 658 Z" fill="#14100F"></path>';
const RIGHT =
  '<path d="M11 -10 L700 -10 L700 910 L11 910 Z" fill="#2436B8"></path><path d="M11 330 L170 -10 L216 220 L142 240 Z" fill="#3A52EE"></path><path d="M11 600 L700 590 L700 658 L11 668 Z" fill="#14100F"></path>';

const half = (side, paths, box) => `
  <div class="half ${side}">
    <svg width="100%" height="100%" viewBox="${box}" preserveAspectRatio="none" aria-hidden="true">
      <g stroke="#14100F" stroke-width="7" stroke-linejoin="round">${paths}</g>
    </svg>
  </div>`;

export const coatHtml = half('left', LEFT, '0 0 249 900') + half('right', RIGHT, '11 0 249 900');
