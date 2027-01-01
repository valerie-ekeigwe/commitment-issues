import { $, animate, slideIn } from '../../lib/dom.js';
import { esc } from '../../lib/words.js';
import { figure } from '../../art/draw.js';
import { state } from '../../state.js';

// where you said you were while GitHub thought you were gone
export function alibi() {
  if (!state.alibi) return null;
  return {
    key: 'alibi',
    bg: '#FFE9E2',
    ink: '#14100F',
    html: `
      <h2>So where were you?</h2>
      <p class="excuse">"${esc(state.alibi)}"</p>
      <p class="sub">Okay. I believe you.</p>
      <div class="fig">${figure('front')}</div>`,
    enter: (el) => animate($('.excuse', el), slideIn(-60, 0), 360, 'ease-out', 500),
  };
}
