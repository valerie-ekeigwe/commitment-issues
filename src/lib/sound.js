import { SND } from '../art/sounds.js';

const clips = {};
let ctx;
let out;

async function wake() {
  if (ctx) return ctx.resume();
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.7;
    out.connect(ctx.destination);
    for (const [name, data] of Object.entries(SND))
      clips[name] = await ctx.decodeAudioData(Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer);
  } catch {
    // no sound, the site still works
  }
}

export function play(name, volume = 0.6, speed = 1) {
  if (!clips[name]) return;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = clips[name];
  source.playbackRate.value = speed;
  gain.gain.value = volume;
  source.connect(gain).connect(out);
  source.start();
}

addEventListener('pointerdown', wake);
addEventListener('keydown', wake);
