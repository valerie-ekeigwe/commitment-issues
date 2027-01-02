import { $ } from '../src/lib/dom.js';
import { wireSound } from '../src/lib/sound.js';
import { startStory, wirePlayer } from '../src/story/player.js';
import { clone } from './git.js';
import { session } from './session.js';

wirePlayer();
wireSound($('#mute'));
const { commits, year } = await clone();
await document.fonts.ready;
startStory((tall) => session(commits, year, tall));
