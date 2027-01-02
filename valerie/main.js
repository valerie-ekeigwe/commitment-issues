import { $ } from '../src/lib/dom.js';
import { wireSound } from '../src/lib/sound.js';
import { goTo, onPage, startStory, wirePlayer } from '../src/story/player.js';
import { mood } from './beat.js';
import { clone } from './git.js';
import { session } from './session.js';

wirePlayer();
onPage(mood);
$('#drawers').onclick = () => goTo('again');
wireSound($('#mute'));
const { commits, year } = await clone();
await document.fonts.ready;
startStory((tall) => session(commits, year, tall));
