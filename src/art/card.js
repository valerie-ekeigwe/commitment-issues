const INK = '#14100F';
const RED = '#F4502F';
const TAGS = ['#FF9DBB', '#A9D3FF', '#5CC7A3', '#FFB38A'];

const picture = (src) =>
  new Promise((done, fail) => {
    const i = new Image();
    i.onload = () => done(i);
    i.onerror = fail;
    i.src = src;
  });

async function character(art) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.style.cssText = 'position:absolute;visibility:hidden';
  svg.innerHTML = `<g>${art}</g>`;
  document.body.append(svg);
  const b = svg.firstElementChild.getBBox();
  const w = b.width + 10;
  const h = b.height + 10;
  svg.remove();
  svg.removeAttribute('style');
  svg.setAttribute('viewBox', `${b.x - 5} ${b.y - 5} ${w} ${h}`);
  svg.setAttribute('width', w * 2);
  svg.setAttribute('height', h * 2);
  const xml = new XMLSerializer().serializeToString(svg);
  return { img: await picture('data:image/svg+xml,' + encodeURIComponent(xml)), ratio: w / h };
}

export async function drawCard({ who, style, lines, art, tags, login, tall }) {
  const W = 1080;
  const H = tall ? 1920 : 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  c.fillStyle = '#FFE9E2';
  c.fillRect(0, 0, W, H);

  const text = (words, x, y, size, color, width, align = 'left') => {
    c.font = `900 ${size}px Anybody, Impact, sans-serif`;
    const fit = Math.min(1, width / c.measureText(words).width);
    c.save();
    c.translate(x, y);
    c.scale(fit, 1);
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(words, 0, 0);
    c.restore();
  };

  const [first, ...rest] = who.toUpperCase().split(' ');
  const pad = 64;
  const big = tall ? 300 : 210;
  const top = tall ? 190 : 130;
  if (rest.length) {
    text(first, pad, top, 120, INK, W - pad * 2);
    text(rest.join(' '), pad, top + big * 0.84, big, RED, W - pad * 2);
  } else text(first, pad, top + big * 0.6, big, RED, W - pad * 2);

  const { img, ratio } = await character(art);
  const room = tall ? 900 : 620;
  const h = Math.min(room, 620 / ratio);
  const floor = tall ? 1400 : 985;
  c.drawImage(img, W / 2 - (h * ratio) / 2, floor - h, h * ratio, h);

  const spots = tall
    ? [
        [60, 640, -6],
        [790, 580, 6],
        [40, 1060, 5],
        [800, 1010, -5],
      ]
    : [
        [60, 390, -6],
        [790, 350, 6],
        [40, 690, 5],
        [800, 660, -5],
      ];
  tags.forEach(([n, label], i) => {
    const [x, y, turn] = spots[i];
    c.save();
    c.translate(x + 115, y);
    c.rotate((turn * Math.PI) / 180);
    c.beginPath();
    for (const [px, py] of [
      [-70, 0],
      [70, 0],
      [115, 50],
      [115, 250],
      [-115, 250],
      [-115, 50],
    ])
      c.lineTo(px, py);
    c.closePath();
    c.fillStyle = TAGS[i];
    c.fill();
    c.lineWidth = 10;
    c.lineJoin = 'round';
    c.strokeStyle = INK;
    c.stroke();
    text(n.toLocaleString('en-CA'), 0, 162, 104, INK, 196, 'center');
    text(label, 0, 216, 38, INK, 196, 'center');
    c.restore();
  });

  const claim = tall ? 1540 : 1104;
  text(style, pad, claim, tall ? 124 : 96, INK, W - pad * 2);
  lines.forEach((l, i) => text(l, pad, claim + (tall ? 78 : 54) * (i + 1), tall ? 56 : 42, INK, W - pad * 2));

  const foot = H - (tall ? 150 : 62);
  text('Commitment Issues', pad, foot, 58, RED, 560);
  text('@' + login, W - pad, foot, 40, INK, 360, 'right');
  return canvas.toDataURL('image/png');
}
