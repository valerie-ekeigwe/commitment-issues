// real recordings of paper, cloth and a button. public domain, see the readme
const FILES = ['page1', 'page2', 'page3', 'page4', 'coat', 'button', 'stamp'];
const clips = {};
let ctx;
let on = true;
let lastPage = 0;
let turn = 0;

try {
  on = localStorage.sound !== 'off';
} catch {
  // private windows
}

async function wake() {
  if (!on) return;
  if (ctx) return ctx.resume();
  ctx = new AudioContext();
  await Promise.all(
    FILES.map(async (name) => {
      const file = await fetch(`/sounds/${name}.mp3`).then((r) => r.arrayBuffer());
      clips[name] = await ctx.decodeAudioData(file);
    }),
  ).catch(() => {});
}

export const speaker = () => (on && ctx ? ctx : null);

export function play(name, volume = 0.5) {
  if (!on || !clips[name]) return;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = clips[name];
  source.playbackRate.value = 0.94 + Math.random() * 0.12;
  gain.gain.value = volume;
  source.connect(gain).connect(ctx.destination);
  source.start();
}

// never the same page twice in a row, and quiet if you're rushing
export function turnPage() {
  const now = performance.now();
  if (now - lastPage < 200) return;
  lastPage = now;
  turn = (turn + 1 + Math.floor(Math.random() * 2)) % 4;
  play(`page${turn + 1}`, 0.4);
}

export function wireSound(button) {
  const show = () => {
    button.textContent = on ? 'Sound on' : 'Sound off';
    button.ariaPressed = on;
  };
  show();
  button.addEventListener('click', () => {
    on = !on;
    try {
      localStorage.sound = on ? 'on' : 'off';
    } catch {
      // private windows
    }
    show();
    wake();
  });
  addEventListener('pointerdown', wake);
  addEventListener('keydown', wake);
}
