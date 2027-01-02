// one song that follows you through the drawers. it sounds different in each one
import { speaker } from '../src/lib/sound.js';

const SONG = '/sounds/beat.mp3';
// [how much of it gets through, how loud]
const ROOMS = {
  start: [500, 0.18],
  github: [420, 0.32],
  music: [19000, 0.5],
  movies: [2400, 0.34],
  linkedin: [1300, 0.22],
  end: [19000, 0.42],
};
let song;
let now = ROOMS.start;

async function load(ctx) {
  song = {};
  const file = await fetch(SONG).catch(() => null);
  if (!file?.ok) return;
  const source = ctx.createBufferSource();
  source.buffer = await ctx.decodeAudioData(await file.arrayBuffer());
  source.loop = true;
  const wall = new BiquadFilterNode(ctx, { frequency: now[0] });
  const gain = new GainNode(ctx, { gain: 0 });
  source.connect(wall).connect(gain).connect(ctx.destination);
  source.start();
  song = { wall, gain };
  settle();
}

function settle() {
  const ctx = speaker();
  if (!song?.gain) return;
  const at = song.gain.context.currentTime;
  song.wall.frequency.setTargetAtTime(now[0], at, 0.25);
  song.gain.gain.setTargetAtTime(ctx ? now[1] : 0, at, 0.2);
}

export function mood({ key, drawer }) {
  // it stops while he says sorry and comes back when his coat opens
  now = ['sorry', 'reveal'].includes(key) ? [19000, 0] : ROOMS[drawer];
  settle();
}

addEventListener('click', () => {
  setTimeout(() => {
    if (!song && speaker()) load(speaker());
    settle();
  }, 50);
});
