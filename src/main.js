import { $, $$ } from './lib/dom.js';
import { openDoor } from './setup/door.js';
import { wireAsk } from './setup/ask.js';
import { wireExtra } from './setup/extra.js';
import { readOutLoud } from './setup/reading.js';
import { go } from './setup/travel.js';
import { wireSound } from './lib/sound.js';
import { wirePlayer } from './story/player.js';

for (const b of $$('[data-go]')) b.addEventListener('click', (e) => go(b.dataset.go, e));
$('#make').addEventListener('click', readOutLoud);
wireAsk();
wireExtra();
wirePlayer();
wireSound($('#mute'));
openDoor();
