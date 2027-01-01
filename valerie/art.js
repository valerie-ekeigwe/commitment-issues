// every drawing in the session
const INK = '#2A1620';
const CREAM = '#FFE9E2';
const CORAL = '#F4502F';
const PINK = '#FF9DBB';
const PEACH = '#FFB38A';
const BLUE = '#3A52EE';
const SKY = '#A9D3FF';
const GREEN = '#12946B';
const DARK = '#1B1430';

const line = `stroke="${INK}" stroke-width="4"`;
const box = (x, y, w, h, fill, rx = 0, more = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${line} ${more}/>`;
const flat = (x, y, w, h, fill, rx = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const shape = (d, fill = 'none', more = line) => `<path d="${d}" fill="${fill}" ${more}/>`;
const dot = (x, y, r, fill, more = line) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const words = (x, y, size, text, fill = INK, more = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" ${more}>${text}</text>`;
const stroke = (color, width) => `stroke="${color}" stroke-width="${width}"`;
const turn = (angle, x, y, what) => `<g transform="translate(${x} ${y}) rotate(${angle})">${what}</g>`;
const room = (wall, ground, what) =>
  `<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${flat(-300, -200, 1200, 540, wall)}${flat(-300, 340, 1200, 120, ground)}${shape('M-300 340 H900')}${what}</svg>`;

// her body is one drawing and every mood is another head
const layer = (name, x, y, w, more = '') =>
  `<image href="/valerie/art/${name}.svg" x="${x}" y="${y}" width="${w}" height="${(w * 510) / 450}" ${more}/>`;
const val = (mood, x, y, w) => layer('body', x, y, w) + layer(mood, x, y, w);

const desk = (x, y, w, top) =>
  box(x + 14, y + 16, 14, 340 - y - 16, top) +
  box(x + w - 28, y + 16, 14, 340 - y - 16, top) +
  box(x, y, w, 18, top, 4);

const plant = (x, y) =>
  shape(
    `M${x} ${y} C${x - 50} ${y - 20} ${x - 46} ${y - 70} ${x - 30} ${y - 84} C${x - 14} ${y - 60} ${x - 4} ${y - 40} ${x} ${y} C${x + 4} ${y - 50} ${x + 14} ${y - 84} ${x + 34} ${y - 92} C${x + 50} ${y - 60} ${x + 36} ${y - 18} ${x} ${y} Z`,
    GREEN,
  ) + shape(`M${x - 24} ${y} H${x + 24} L${x + 17} ${y + 44} H${x - 17} Z`, CORAL);

export const MOODS = ['happy', 'flat', 'away', 'caught', 'closed'];

// bill is a rubber duck. engineers explain their problems to one, so he's qualified
const bill = `
  <g id="bill">
    ${shape('M500 802 C476 700 520 640 600 632 C650 628 690 640 716 606 C744 640 748 720 716 764 C690 800 640 812 590 812 C550 812 520 812 500 802 Z', '#FFC93C')}
    ${shape('M580 704 C622 668 690 676 704 706 C696 752 640 768 600 752 C584 744 574 724 580 704 Z', '#F2AE1E')}
    <g id="bill-head">
      ${dot(556, 568, 82, '#FFC93C')}
      ${shape('M560 488 C556 462 578 452 588 464 C598 452 616 464 600 486', '#FFC93C')}
      ${shape('M492 580 C462 566 434 574 424 590 C436 612 466 618 498 608 Z', CORAL)}
      ${shape('M426 591 C450 596 472 596 494 592', 'none', stroke(INK, 3.5))}
      <g id="bill-eyes">${dot(520, 556, 8, INK, '')}${dot(580, 556, 8, INK, '')}</g>
      ${dot(520, 554, 27, '#ffffff22', stroke(INK, 5))}${dot(580, 554, 27, '#ffffff22', stroke(INK, 5))}
      ${shape('M547 552 C550 546 552 546 554 552 M607 550 L634 542', 'none', stroke(INK, 5))}
      <g id="bill-brow">${shape('M500 516 C510 508 524 508 534 514 M566 514 C576 508 590 508 600 516', 'none', stroke(INK, 6))}</g>
    </g>
    ${shape('M520 650 C560 676 612 668 640 640', 'none', stroke(BLUE, 9))}
    ${turn(6, 560, 704, box(-25, -34, 50, 62, CREAM, 5) + words(0, -8, 17, 'BILL') + flat(-15, 2, 30, 4, '#C9A7A0') + flat(-15, 11, 20, 4, '#C9A7A0'))}
    ${turn(-5, 470, 772, box(-64, -46, 104, 70, '#CFC7DC', 8) + dot(-12, -12, 8, CORAL, '') + box(-72, 24, 120, 11, CREAM, 4))}
  </g>`;

export const scene = () => `
  <svg viewBox="0 0 800 1050" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <rect id="wall" x="-400" y="-400" width="1600" height="1340" fill="#3D2A5C"/>
    ${flat(-400, 930, 1600, 300, '#241636')}
    ${shape('M-400 930 H1200')}
    ${box(96, 96, 268, 250, '#0B0E24', 6)}
    ${[
      [130, 130, 2],
      [190, 168, 3],
      [250, 126, 2],
      [320, 150, 2],
      [150, 220, 2],
      [292, 214, 3],
    ]
      .map(([x, y, r]) => dot(x, y, r, CREAM, ''))
      .join('')}
    ${dot(312, 148, 22, CREAM, '')}${dot(302, 142, 19, '#0B0E24', '')}
    ${shape('M99 343 V282 H132 V256 H170 V296 H206 V240 H240 V280 H276 V262 H312 V300 H361 V343 Z', '#231B45', '')}
    ${[
      [142, 270],
      [154, 290],
      [216, 254],
      [226, 276],
      [286, 276],
      [300, 290],
      [112, 300],
    ]
      .map(([x, y]) => flat(x, y, 6, 8, PEACH))
      .join('')}
    ${shape('M230 96 V346 M96 222 H364', 'none', stroke(INK, 7))}${shape('M96 96 h268 v250 h-268 Z', 'none', stroke(INK, 8))}
    ${box(82, 346, 296, 16, CREAM, 3)}
    ${box(470, 130, 236, 168, CORAL, 4)}${box(488, 148, 200, 132, CREAM, 2)}
    ${words(588, 190, 21, 'THIS DUCK HAS')}${words(588, 216, 21, 'READ THE DOCS')}${dot(588, 250, 15, CORAL)}
    ${box(734, 420, 12, 500, INK)}${shape('M690 424 L712 356 H768 L790 424 Z', PEACH)}${box(706, 916, 68, 14, INK, 6)}
    ${shape('M40 962 C40 930 760 930 760 962 C760 1004 40 1004 40 962 Z', PINK)}
    ${box(36, 560, 416, 300, CORAL, 46)}
    ${box(60, 760, 370, 112, '#E0442A', 20)}
    ${shape('M245 764 V870')}
    ${box(4, 656, 74, 236, CORAL, 34)}${box(410, 656, 74, 236, CORAL, 34)}
    ${box(28, 890, 20, 40, INK, 4)}${box(440, 890, 20, 40, INK, 4)}
    <g id="val">${layer('body', 62, 438, 364)}${MOODS.map((m) => layer(m, 62, 438, 364, `class="mood" data-mood="${m}"`)).join('')}</g>
    ${shape('M520 690 C520 640 760 620 768 690 V880 H520 Z', BLUE)}
    ${bill}
    ${shape('M500 800 H786 V890 C786 906 500 906 500 890 Z', BLUE)}
    ${box(724, 716, 62, 180, BLUE, 28)}
    ${box(520, 900, 18, 32, INK, 4)}${box(744, 900, 18, 32, INK, 4)}
  </svg>`;

export const PICTURES = {
  office: () =>
    room(
      '#CFE3E0',
      '#7FA6A4',
      box(30, 24, 150, 112, CREAM, 3) +
        flat(44, 40, 52, 34, SKY) +
        flat(106, 40, 60, 8, INK) +
        flat(106, 56, 44, 8, '#C9A7A0') +
        flat(44, 86, 122, 8, '#C9A7A0') +
        flat(44, 102, 96, 8, '#C9A7A0') +
        dot(270, 76, 34, CREAM) +
        shape('M270 76 V54 M270 76 L286 84') +
        box(458, 126, 108, 214, '#8FB0AE', 4) +
        [134, 202, 270]
          .map((y) => box(466, y, 92, 60, '#B9D2CF', 3) + box(496, y + 24, 32, 10, INK, 4))
          .join('') +
        plant(512, 82) +
        val('flat', 196, 104, 208) +
        box(88, 280, 320, 50, '#A96F49') +
        desk(60, 262, 376, '#C98A5E') +
        box(82, 176, 118, 78, INK, 6) +
        flat(90, 184, 102, 60, CREAM) +
        flat(90, 184, 102, 12, BLUE) +
        flat(98, 204, 38, 30, PINK) +
        flat(142, 204, 42, 6, INK) +
        flat(142, 216, 30, 6, '#C9A7A0') +
        box(128, 252, 26, 10, INK) +
        [0, 1, 2, 3, 4]
          .map((i) => box(372 - (i % 2) * 4, 250 - i * 12, 52, 12, [CREAM, PINK, CREAM, SKY, CREAM][i], 1))
          .join(''),
    ),

  sites: () =>
    room(
      '#C4472E',
      '#7E2A22',
      // the airport
      box(28, 246, 176, 24, INK, 12) +
        dot(48, 258, 7, '#8F87A8', '') +
        dot(116, 258, 7, '#8F87A8', '') +
        dot(184, 258, 7, '#8F87A8', '') +
        box(40, 270, 12, 70, INK) +
        box(178, 270, 12, 70, INK) +
        shape('M62 222 H168 L158 246 H72 Z', '#CFC7DC') +
        box(84, 194, 62, 30, BLUE, 5) +
        shape('M104 194 v-9 h22 v9') +
        box(66, 84, 98, 44, INK, 5) +
        words(115, 113, 20, 'GATE 1', PEACH) +
        // the rocket
        shape('M264 340 L276 306 H324 L336 340 Z', '#8F87A8') +
        shape('M270 270 L244 312 L274 302 Z M330 270 L356 312 L326 302 Z', BLUE) +
        shape('M300 84 C336 128 338 220 326 304 H274 C262 220 264 128 300 84 Z', CREAM) +
        shape('M300 84 C316 104 325 126 330 148 H270 C275 126 284 104 300 84 Z', PINK) +
        dot(300, 188, 17, SKY) +
        // the tvs
        [258, 176, 94]
          .map(
            (y, i) =>
              box(424, y, 112, 82, INK, 10) +
              flat(434, y + 10, 72, 60, [SKY, PINK, GREEN][i], 12) +
              dot(521, y + 24, 5, CREAM, '') +
              dot(521, y + 42, 5, CREAM, ''),
          )
          .join('') +
        shape('M462 94 L438 50 M482 94 L508 46') +
        [
          [116, 176, -12],
          [300, 232, 9],
          [480, 210, -7],
        ]
          .map(([x, y, a]) =>
            turn(
              a,
              x,
              y,
              box(-52, -18, 104, 36, CREAM, 3) +
                words(0, 8, 21, 'NEVER MIND', CORAL, 'textLength="88" lengthAdjust="spacingAndGlyphs"'),
            ),
          )
          .join(''),
    ),
};

// what's in the basement
const face = (x, y, mouth) =>
  dot(x - 16, y, 7, CREAM, '') + dot(x + 16, y, 7, CREAM, '') + shape(mouth, 'none', stroke(CREAM, 5));
const thing = (what) => `<svg viewBox="0 0 240 200" aria-hidden="true">${what}</svg>`;

export const THINGS = {
  still: () =>
    thing(
      shape('M64 186 L102 110 H148 L184 186 Z', '#CFC7DC') +
        turn(
          -3,
          122,
          78,
          box(-102, -66, 204, 134, DARK, 14) +
            flat(-90, -54, 180, 110, SKY, 6) +
            words(-22, 18, 50, '9:41', INK) +
            dot(56, 2, 22, CORAL),
        ),
    ),
  buddy: () =>
    thing(
      box(66, 10, 108, 182, '#CFC7DC', 22) +
        dot(96, 42, 15, INK) +
        dot(128, 42, 15, INK) +
        dot(120, 122, 46, DARK) +
        face(120, 114, 'M108 134 C114 142 126 142 132 134'),
    ),
  kobo: () =>
    thing(
      box(38, 8, 164, 184, CREAM, 12) +
        box(52, 22, 112, 154, '#F7F1E8', 3) +
        [44, 60, 76, 92, 108, 124]
          .map((y, i) => flat(64, y, i % 3 === 2 ? 56 : 88, 7, '#8F87A8', 3))
          .join('') +
        words(108, 164, 17, '43%') +
        box(174, 70, 16, 24, INK, 5) +
        box(174, 104, 16, 24, INK, 5),
    ),
  bookmark: () =>
    thing(
      shape(
        'M20 150 C60 130 100 134 120 152 C140 134 180 130 220 150 V186 C180 168 140 172 120 188 C100 172 60 168 20 186 Z',
        CREAM,
      ) +
        shape('M92 14 H148 V152 L120 134 L92 152 Z', CORAL) +
        face(120, 60, 'M108 86 C114 78 126 78 132 86') +
        dot(140, 74, 4, SKY, ''),
    ),
  huddle: () =>
    thing(
      shape('M26 150 C26 60 214 60 214 150 C214 190 26 190 26 150 Z', DARK) +
        shape('M36 158 C60 184 180 184 204 158', 'none', `${stroke(PINK, 8)} stroke-dasharray="26 12"`) +
        face(120, 118, 'M106 136 C112 144 128 144 134 136'),
    ),
  shelfie: () =>
    thing(
      box(70, 6, 100, 188, DARK, 20) +
        flat(80, 18, 80, 164, CREAM, 12) +
        flat(86, 92, 68, 5, INK) +
        flat(86, 160, 68, 5, INK) +
        box(92, 58, 16, 34, CORAL, 3) +
        box(114, 46, 16, 46, BLUE, 3) +
        box(136, 64, 14, 28, PINK, 3) +
        box(94, 128, 24, 32, GREEN, 5) +
        box(126, 118, 18, 42, PEACH, 3),
    ),
  pandem: () =>
    thing(
      turn(
        -6,
        120,
        100,
        shape('M-92 -56 H92 V-16 C74 -16 74 16 92 16 V56 H-92 V16 C-74 16 -74 -16 -92 -16 Z', PEACH) +
          shape('M44 -56 V56', 'none', `${stroke(INK, 4)} stroke-dasharray="7 8"`) +
          words(-22, 0, 31, 'PANDEM') +
          words(-22, 27, 16, 'ORDERS OPEN') +
          words(68, 9, 25, '12'),
      ),
    ),
  darkroom: () =>
    thing(
      shape('M0 22 C80 44 160 44 240 22', 'none', stroke(CREAM, 4)) +
        [
          [56, 34, -5, '#8E1F1F'],
          [122, 40, 3, '#5A1414'],
          [188, 34, -3, '#8E1F1F'],
        ]
          .map(([x, y, a, c]) =>
            turn(
              a,
              x,
              y,
              box(-28, 4, 56, 74, CREAM, 2) + flat(-21, 11, 42, 48, c) + box(-5, -8, 10, 20, PEACH, 2),
            ),
          )
          .join('') +
        box(30, 142, 180, 44, '#8E1F1F', 6) +
        shape('M42 154 H198', 'none', stroke(PINK, 5)),
    ),
};
