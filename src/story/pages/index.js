import { isTall } from '../../lib/dom.js';
import { state } from '../../state.js';
import { cover } from './cover.js';
import { calendar } from './calendar.js';
import { gap } from './gap.js';
import { projects } from './projects.js';
import { spotlights } from './spotlights.js';
import { languages } from './languages.js';
import { branches } from './branches.js';
import { diff } from './diff.js';
import { clearout } from './clearout.js';
import { message } from './message.js';
import { hours } from './hours.js';
import { bond } from './bond.js';
import { bench } from './bench.js';
import { reveal } from './reveal.js';
import { issues } from './issues.js';
import { share } from './share.js';
import { age } from './age.js';
import { ex } from './ex.js';
import { style } from './style.js';

const ORDER = [
  cover,
  calendar,
  gap,
  projects,
  spotlights,
  languages,
  branches,
  diff,
  clearout,
  message,
  hours,
  ex,
  bond,
  age,
  bench,
  reveal,
  style,
  issues,
  share,
];

// a page returns nothing when there is nothing to say about you
export const makePages = () => ORDER.flatMap((page) => page(state.year, isTall()) || []);
