// his window, and everything that happens outside it while you are gone

const YEAR = [
  [
    0,
    {
      sky: '#CBD8E6',
      far: '#E4EBF2',
      near: '#D5E0EA',
      leaf: '#D9481F',
      wall: '#8E8CA3',
      floor: '#534557',
      leaves: 0.15,
      snow: 1,
    },
  ],
  [
    85,
    {
      sky: '#B5DDF5',
      far: '#9CC98F',
      near: '#6FAE72',
      leaf: '#8CCB6B',
      wall: '#DDB3A4',
      floor: '#8A5140',
      leaves: 0.35,
      snow: 0,
    },
  ],
  [
    150,
    {
      sky: '#8FD0FF',
      far: '#6DBE7E',
      near: '#3F9D62',
      leaf: '#2F8A4F',
      wall: '#F0BC9E',
      floor: '#9A563B',
      leaves: 1,
      snow: 0,
    },
  ],
  [
    245,
    {
      sky: '#8FD0FF',
      far: '#7DBB70',
      near: '#4E9A58',
      leaf: '#4F9440',
      wall: '#F0BC9E',
      floor: '#9A563B',
      leaves: 1,
      snow: 0,
    },
  ],
  [
    285,
    {
      sky: '#FFC9A0',
      far: '#E0A050',
      near: '#C4702F',
      leaf: '#F08A2A',
      wall: '#E59A74',
      floor: '#8A4A30',
      leaves: 0.85,
      snow: 0,
    },
  ],
  [
    312,
    {
      sky: '#C9CDD8',
      far: '#B98A62',
      near: '#8C6446',
      leaf: '#D9481F',
      wall: '#B08E8C',
      floor: '#6B4742',
      leaves: 0.2,
      snow: 0,
    },
  ],
  [
    335,
    {
      sky: '#CBD8E6',
      far: '#E4EBF2',
      near: '#D5E0EA',
      leaf: '#D9481F',
      wall: '#8E8CA3',
      floor: '#534557',
      leaves: 0.15,
      snow: 1,
    },
  ],
  [
    366,
    {
      sky: '#CBD8E6',
      far: '#E4EBF2',
      near: '#D5E0EA',
      leaf: '#D9481F',
      wall: '#8E8CA3',
      floor: '#534557',
      leaves: 0.15,
      snow: 1,
    },
  ],
];

const mix = (a, b, t) => {
  if (typeof a === 'number') return a + (b - a) * t;
  const c = [1, 3, 5].map((i) => {
    const x = parseInt(a.slice(i, i + 2), 16);
    return Math.round(x + (parseInt(b.slice(i, i + 2), 16) - x) * t);
  });
  return `rgb(${c})`;
};

function season(day) {
  const i = Math.max(
    1,
    YEAR.findIndex(([d]) => d >= day),
  );
  const [d0, a] = YEAR[i - 1];
  const [d1, b] = YEAR[i];
  const t = (day - d0) / (d1 - d0);
  return Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], t)]));
}

const noise = (i) => (((Math.sin(i * 127.1) * 43758.5453) % 1) + 1) % 1;

export function windowHtml(art, tall) {
  const wx = tall ? 0 : 290;
  const w = tall ? 350 : 680;
  const top = tall ? 300 : 110;
  const h = tall ? 330 : 440;
  const x = wx - w / 2;
  const cx = tall ? 40 : 420;
  const k = tall ? 0.58 : 0.62;
  const hang = tall ? 350 : 230;
  const floor = tall ? 735 : 690;
  const tx = x + w * 0.27;
  const ty = top + h * 0.86;
  const r = h * 0.17;
  const hill = (y, a) =>
    `M${x} ${y} C${x + w * 0.3} ${y - a} ${x + w * 0.5} ${y + a * 0.5} ${x + w * 0.72} ${y - a * 0.4} C${x + w * 0.85} ${y - a} ${x + w} ${y - a * 0.5} ${x + w} ${y} L${x + w} ${top + h} L${x} ${top + h} Z`;
  const falling = (n, draw) => Array.from({ length: n }, (_, i) => draw(x + noise(i) * w, i)).join('');
  return `<svg class="scene" viewBox="-800 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect data-w="wall" x="-1600" y="-400" width="3200" height="1700"></rect>
<clipPath id="pane"><rect x="${x}" y="${top}" width="${w}" height="${h}"></rect></clipPath>
<g clip-path="url(#pane)">
<rect data-w="sky" x="${x}" y="${top}" width="${w}" height="${h}"></rect>
<circle class="sun" cx="${x}" cy="${top + h * 0.5}" r="${h * 0.09}" fill="#FFE07A"></circle>
<path data-w="far" d="${hill(top + h * 0.72, h * 0.2)}"></path>
<path data-w="near" d="${hill(top + h * 0.88, h * 0.13)}"></path>
<path d="M${tx} ${ty + 40} L${tx} ${ty - r * 1.4} M${tx} ${ty - r * 0.7} L${tx + r * 0.8} ${ty - r * 1.7} M${tx} ${ty - r} L${tx - r * 0.8} ${ty - r * 1.9}" stroke="#5A3422" stroke-width="9"></path>
<g data-w="leaf" class="tree-top" style="transform-box:fill-box;transform-origin:50% 90%"><circle cx="${tx - r * 0.8}" cy="${ty - r * 1.7}" r="${r * 0.85}"></circle><circle cx="${tx + r * 0.8}" cy="${ty - r * 1.6}" r="${r * 0.85}"></circle><circle cx="${tx}" cy="${ty - r * 2.4}" r="${r}"></circle></g>
<g class="drop">${falling(22, (fx, i) => `<path data-x="${fx}" d="M0 0 C10 -12 24 -8 26 2 C18 10 6 10 0 0 Z" fill="${['#F4502F', '#FFB38A', '#B93016', '#FFC24A'][i % 4]}"></path>`)}</g>
<g class="snow" fill="#FFFFFF">${falling(60, (fx, i) => `<circle data-x="${fx}" r="${3 + noise(i + 90) * 5}"></circle>`)}</g>
</g>
<path d="M${x} ${top} h${w} v${h} h${-w} Z M${wx} ${top} v${h} M${x} ${top + h * 0.42} h${w}" fill="none" stroke="#FFF6EE" stroke-width="18"></path>
<rect x="${x - 26}" y="${top + h}" width="${w + 52}" height="20" fill="#FFF6EE"></rect>
<g class="plant" style="transform-box:fill-box;transform-origin:50% 100%"><path d="M${x + 70} ${top + h - 44} C${x + 50} ${top + h - 90} ${x + 30} ${top + h - 92} ${x + 22} ${top + h - 112} M${x + 70} ${top + h - 44} C${x + 74} ${top + h - 96} ${x + 70} ${top + h - 110} ${x + 78} ${top + h - 134} M${x + 70} ${top + h - 44} C${x + 92} ${top + h - 90} ${x + 108} ${top + h - 90} ${x + 118} ${top + h - 106}" fill="none" stroke="#2F8A4F" stroke-width="11" stroke-linecap="round"></path></g>
<path d="M${x + 42} ${top + h - 48} h56 l-8 48 h-40 Z" fill="#F4502F" stroke="#14100F" stroke-width="6"></path>
<rect data-w="floor" x="-1600" y="${floor - 25}" width="3200" height="900"></rect>
<path d="M${cx} ${hang - 8} V${floor + 14} M${cx - 64} ${floor + 22} L${cx} ${floor - 14} L${cx + 64} ${floor + 22} M${cx} ${hang + 6} L${cx + 92} ${hang - 42}" stroke="#14100F" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"></path>
<circle cx="${cx}" cy="${hang - 12}" r="14" fill="#F4502F" stroke="#14100F" stroke-width="6"></circle>
<g transform="translate(${cx - 150 - 195 * k} ${floor + 10 - 754 * k}) scale(${k})">${art.shoes}</g>
<g class="hung" style="transform-origin:${cx}px ${hang}px"><g transform="translate(${cx - 195 * k} ${hang - 300 * k}) scale(${k})">${art.coat}<g class="peek" style="opacity:0"><g stroke="#14100F" stroke-width="6">${art.eyes}</g></g></g></g>
<g transform="translate(${cx + 92 - 195 * k} ${hang - 84 - 190 * k}) scale(${k})">${art.hat}</g>
<g class="spider"><path d="M${cx - 40} -500 V${hang + 176}" stroke="#FFFFFF" stroke-width="3"></path><circle cx="${cx - 40}" cy="${hang + 190}" r="17" fill="#14100F"></circle><circle cx="${cx - 46}" cy="${hang + 188}" r="5" fill="#FFF"></circle><circle cx="${cx - 34}" cy="${hang + 188}" r="5" fill="#FFF"></circle><path d="M${cx - 54} ${hang + 182} l-16 -10 M${cx - 56} ${hang + 194} l-16 6 M${cx - 26} ${hang + 182} l16 -10 M${cx - 24} ${hang + 194} l16 6" stroke="#14100F" stroke-width="4"></path></g>
</svg>`;
}

export function windowAt(root, from, days, t, tall) {
  const date = new Date(Date.parse(from + 'T12:00:00Z') + t * days * 864e5);
  const s = season((date - Date.UTC(date.getUTCFullYear(), 0, 1)) / 864e5);
  for (const e of root.querySelectorAll('[data-w]')) e.style.fill = s[e.dataset.w];
  const top = tall ? 300 : 110;
  const h = tall ? 330 : 440;
  const w = tall ? 350 : 680;
  const set = (q, css) => (root.querySelector(q).style.transform = css);
  const sun = (t * 7) % 1;
  set('.sun', `translate(${sun * w}px,${-Math.sin(sun * Math.PI) * h * 0.36}px)`);
  set('.tree-top', `scale(${s.leaves})`);
  set('.plant', `rotate(${Math.max(0, t - 0.25) * 88}deg) scaleY(${1 - t * 0.3})`);
  set('.spider', `translateY(${-700 * Math.max(0, 1 - Math.max(0, t - 0.55) * 4) - (t === 1 ? 900 : 0)}px)`);
  const fall = Math.max(0, 1 - Math.abs(s.leaves - 0.5) * 2.2) * (s.snow < 0.3);
  const drop = (q, amount, pace) => {
    const g = root.querySelector(q);
    g.style.opacity = amount;
    if (amount)
      [...g.children].forEach((e, i) => {
        const y = (noise(i + 40) + t * pace * (0.7 + noise(i + 7))) % 1;
        e.style.transform = `translate(${+e.dataset.x - y * 50}px,${top - 20 + y * (h + 40)}px) rotate(${y * 400}deg)`;
      });
  };
  drop('.drop', fall, 16);
  drop('.snow', Math.min(1, s.snow * 1.4), 24);
  return date.toISOString().slice(0, 10);
}
