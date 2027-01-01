import { isTall } from '../../lib/dom.js';
import { state } from '../../state.js';
import { cover } from './cover.js';
import { calendar } from './calendar.js';
import { gap } from './gap.js';
import { alibi } from './alibi.js';
import { onread } from './onread.js';
import { projects } from './projects.js';
import { spotlights } from './spotlights.js';
import { languages } from './languages.js';
import { type } from './type.js';
import { branches } from './branches.js';
import { diff } from './diff.js';
import { clearout } from './clearout.js';
import { message } from './message.js';
import { ick } from './ick.js';
import { hours } from './hours.js';
import { couples } from './couples.js';
import { bombshell } from './bombshell.js';
import { crowd } from './crowd.js';
import { flings } from './flings.js';
import { parents } from './parents.js';
import { ex } from './ex.js';
import { bond } from './bond.js';
import { age } from './age.js';
import { bench } from './bench.js';
import { reveal } from './reveal.js';
import { style } from './style.js';
import { issues } from './issues.js';
import { share } from './share.js';

const ORDER = [
  cover,
  calendar,
  gap,
  alibi,
  onread,
  projects,
  spotlights,
  languages,
  type,
  branches,
  diff,
  clearout,
  message,
  ick,
  hours,
  couples,
  bombshell,
  crowd,
  flings,
  parents,
  ex,
  bond,
  age,
  bench,
  reveal,
  style,
  issues,
  share,
];

// a page can return nothing if there's nothing to say about you. when there's too much,
// these get cut first, starting from the left
const CUT_FIRST = [
  'branches',
  'ick',
  'diff',
  'age',
  'clearout',
  'bond',
  'type',
  'flings',
  'crowd',
  'parents',
];
const MOST = 25;

export function makePages() {
  const pages = ORDER.flatMap((page) => page(state.year, isTall()) || []);
  const seen = new Set(pages.map((p) => p.key));
  const cut = CUT_FIRST.filter((key) => seen.has(key)).slice(0, Math.max(0, pages.length - MOST));
  return pages.filter((p) => !cut.includes(p.key));
}
