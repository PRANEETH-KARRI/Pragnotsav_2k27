/*
 * The plain 2D campus map, A4 portrait at 300 dpi, as an SVG string. North is up:
 * +z is north, -x is east. Same positions as the model in campusScene.js.
 */
const W = 2480;
const H = 3508;
const S = 4.43; // pixels to a scene unit (1.4 to the metre)
const K = S / 5.2; // the lettering was sized at 5.2
const TOP = 480;
const NAVY = '#14233f';
const X = (x) => 70 + (264 - x) * S;
const Y = (z) => TOP + (170 - z) * S;

const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const shape = (points, fill, more = '') =>
  `<polygon points="${points.map(([x, z]) => `${X(x).toFixed(1)},${Y(z).toFixed(1)}`).join(' ')}" fill="${fill}" stroke-linejoin="round" ${more}/>`;
const text = (x, z, size, words, { fill = NAVY, weight = 700, turn = 0, dy = 0 } = {}) =>
  `<text transform="translate(${X(x).toFixed(1)} ${(Y(z) + dy * K).toFixed(1)}) rotate(${turn})" font-size="${Math.max(21, size * K).toFixed(1)}" font-weight="${weight}" fill="${fill}" text-anchor="middle" dominant-baseline="central">${words}</text>`;

// Names, block letters and roads follow the layout board at the college gate.
// [name, block, colour, outline, label spot, name size]
const TEAL = '#0b7569';
const BLOCKS = [
  ['ADMIN', 'Block A', '#1f4fa6', [[-58.5, 15.5], [58.5, 15.5], [58.5, -35.5], [36.5, -35.5], [36.5, -15], [-36.5, -15], [-36.5, -35.5], [-58.5, -35.5]], [0, 0.5], 74],
  ['ECE', 'Block B', '#7b35c9', box(8.5, 60.5, -89.5, -43.5), [34.5, -66.5], 74],
  ['CSE', 'Block C', '#cf500a', box(-60.5, -8.5, -89.5, -43.5), [-34.5, -66.5], 74],
  ['CHEM', 'Block D', '#d6246a', box(-60.5, -8.5, -148.5, -102.5), [-34.5, -125.5], 74],
  ['EEE', 'Block E', '#2a35d1', box(8.5, 60.5, -148.5, -102.5), [34.5, -125.5], 74],
  ['MECH', 'Block F', '#8f5212', [[-58.5, -162], [-36.5, -162], [-36.5, -185], [36.5, -185], [36.5, -162], [58.5, -162], [58.5, -213.5], [-58.5, -213.5]], [0, -199], 74],
  ['IT', 'Block G', TEAL, [[81.9, -165], [105.4, -165], [105.4, -236.2], [75.9, -236.2], [75.9, -223.6], [81.9, -223.6]], [93.6, -202], 66],
  ['CSD', 'Block I', TEAL, [[107, -165], [123.2, -165], [123.2, -155.4], [133.8, -155.4], [133.8, -165], [145.6, -165], [145.6, -236.2], [122.6, -236.2], [122.6, -180.2], [107, -180.2]], [134.1, -205], 46],
  ['CIVIL', 'Block H', '#5b6b84', box(84, 145.6, -286.6, -255.1), [115, -270.5], 66],
  ['DINING', 'and Incubation Centre', '#6f7f63', [[-30.8, -341.9], [46.5, -341.9], [46.5, -359.6], [52.6, -359.6], [52.6, -373.4], [46.5, -373.4], [46.5, -415.4], [23.8, -415.4], [23.8, -361.5], [-30.8, -361.5]], [8, -351.7], 46],
  ['HOSPITAL', '', '#15793b', box(-214.5, -101.5, -114.5, 70.5), [-158, -22], 84],
];
// [x, z, width, depth]
const ROADS = [
  [0, 130, 540, 15],
  [-46.4, 61.5, 9.3, 77],
  [-59.6, 61.5, 9.3, 77],
  [2.9, 19.2, 134.2, 10], // in front of Admin
  [0, 32, 34, 18], // the bay at the Admin entrance
  [66.8, -153.4, 7.8, 355.2], // down the side of the blocks
  [0, -100, 7, 170], // the straight road from Admin to MECH
  [33.5, -38.2, 67, 4.6], // between Admin and ECE
  [33.5, -96, 67, 6], // between ECE and EEE
  [33.5, -154.6, 67, 5.6], // between EEE and MECH
  [111, -148.6, 88, 5], // the path before Blocks G and I, and the road behind them
  [155, -292, 5, 288],
  [104, -245.4, 68, 6], // the canteen way, between IT and Civil
  [106, -291, 78, 6], // behind Civil
  [67, -318, 11.6, 32], // through the back gate
  [-20, -335, 132, 10], // along the dining block to the hospital side
  [160, -436, 230, 6], // out to NH 16
  [-86, -98, 8, 484],
  [-156, 84, 132, 7],
];

export function flatMap(logo) {
  const road = ([x, z, w, d], grow, fill) => shape(box(x - w / 2 - grow, x + w / 2 + grow, z - d / 2 - grow, z + d / 2 + grow), fill);
  const out = [
    shape(box(-270, 270, -445, 175), '#eef3e4'),
    shape(box(-37, 77, 29, 97), '#bfe09a'), // ground
    shape(box(78, 216, -144, -12), '#efd9b0'), // playground
    shape(box(-36, 36, -43, -15), '#cfe6b4'), // garden courts
    shape(box(-36, 36, -185, -157.5), '#cfe6b4'),
    shape(box(-35, -8, -165, -153), '#3b3a3d'), // amphitheatre: black seats, red stairs, slate floor
    ...[-34, -21.8, -9].map((x) => shape(box(x - 1.1, x + 1.1, -165, -153), '#c4202c')),
    shape(box(-35, -8, -175, -165), '#9aa5ad'),
    shape(box(-28.4, -14.7, -174.4, -169), '#f2ecdc'),
    shape(box(-90, 22, 103, 121), '#d9dde3'), // forecourt
    shape(box(107, 122.6, -238, -180.2), '#cfe6b4'), // the court between IT and CSD
    shape(box(-13, 57, -290.1, -239), '#c3c9d3', 'stroke="#ffffff" stroke-width="6"'), // the one block behind MECH
    shape(box(46.5, 83.3, -439, -330), '#dfe3e9'), // bus parking
    ...[[83.3, 105, -381.1, -323], [84.1, 105, -425.2, -384.6]].map((b) => shape(box(...b), '#c3c9d3', 'stroke="#ffffff" stroke-width="6"')),
    ...ROADS.map((r) => road(r, 0.7, '#8e98a8')),
    ...ROADS.map((r) => road(r, 0, '#ffffff')),
    shape(box(57.6, 67.4, 52.4, 67.8), '#c81e3a'), // stage
    `<ellipse cx="${X(170)}" cy="${Y(-113)}" rx="${40 * S}" ry="${26 * S}" fill="#a9d184" stroke="#ffffff" stroke-width="5"/>`,
    shape(box(168.5, 171.5, -123, -103), '#e3c48d'), // cricket pitch
    ...[[94.6, 25, 46, '#7fbbe6', -121], [94.6, 21, 39.2, '#b4685f', -121], [128, 11, 20, '#c9743a', -56], [151, 11, 20, '#c9743a', -56]].flatMap(([x, w, d, c, z]) => [
      shape(box(x - w / 2, x + w / 2, z - d / 2, z + d / 2), c, 'stroke="#ffffff" stroke-width="5"'),
      `<line x1="${X(x - w / 2)}" x2="${X(x + w / 2)}" y1="${Y(z)}" y2="${Y(z)}" stroke="#ffffff" stroke-width="5"/>`,
    ]),
    ...[[84, -31], [-75, -90]].map(([a, b]) => `<line x1="${X(a)}" x2="${X(b)}" y1="${Y(100)}" y2="${Y(100)}" stroke="${NAVY}" stroke-width="7"/>`),
    shape(box(-73, -33, 97.5, 102.5), NAVY), // gate
    shape(box(60, 73.6, -305.5, -302.5), NAVY), // back gate
    shape(box(-79, -67, 32, 80), '#e08a2c', 'stroke="#ffffff" stroke-width="4"'), // shops
    // The rows of shops along the road outside
    ...[[-172, -98, 104, 121.5], [-40, 66, 138.5, 151.5]].map((b) => shape(box(...b), '#e08a2c', 'stroke="#ffffff" stroke-width="4"')),
    shape(box(73, 81.5, -47, -34.6), '#6b7280', 'stroke="#ffffff" stroke-width="4"'), // main panel room
  ];
  // College buses in their rows
  [[57.3, -359.7], [62.2, -357.9], [67.1, -361.4], [67, -378.2], [66.8, -395], [57.7, -409.8], [52.6, -408.4]].forEach(([x, z]) => out.push(shape(box(x - 1.7, x + 1.7, z - 6.8, z + 6.8), '#e2a512', 'stroke="#ffffff" stroke-width="2"')));
  BLOCKS.forEach(([name, block, colour, points, [x, z], size]) => {
    out.push(shape(points, colour, 'stroke="#ffffff" stroke-width="6"'));
    out.push(text(x, z, size, name, { fill: '#ffffff', weight: 800, dy: block ? (size < 50 ? -15 : -20) : 0 }));
    if (block) out.push(text(x, z, size < 50 ? 28 : 32, block, { fill: '#ffffff', weight: 600, dy: size < 50 ? 23 : 38 }));
  });
  out.push(
    text(16, 66, 62, 'Ground'),
    text(108, 65, 44, 'Open air'),
    text(108, 55.5, 44, 'auditorium'),
    text(121, -25, 50, 'Playground'),
    text(94.6, -114, 21, 'Basketball', { fill: '#ffffff' }),
    text(97, -37.6, 24, 'Panel room'),
    text(126, -73, 23, 'Volleyball'),
    text(153, -73, 23, 'Throw ball'),
    text(170, -130, 32, 'Cricket'),
    text(-45, 117, 50, 'Main gate'),
    text(40, -304, 34, 'Back gate'),
    text(74.6, -400, 34, 'Bus parking', { turn: -90 }),
    text(-24, -335, 30, 'To the hospital &#8594;'),
    text(126.7, -259.2, 25, 'Canteen', { fill: '#ffffff' }),
    text(114.8, -208, 23, 'Court'),
    text(88, 130, 40, 'NRI Medical College Road'),
    text(226, 130, 36, '&#8592; To NH 16'),
    text(216, -436, 30, '&#8592; To NH 16'),
    text(-86, -200, 34, 'NRI College Road', { turn: -90 }),
    text(-46.4, 62, 34, 'Double road', { turn: -90 }),
    text(-73, 56, 32, 'Shops', { turn: -90, fill: '#ffffff' }),
    text(-135, 113, 32, 'Shops', { fill: '#ffffff' }),
    text(13, 145, 32, 'Shops', { fill: '#ffffff' }),
    text(-21.5, -171.4, 21, 'Amphitheatre'),
    text(0, -66.5, 28, 'Road', { turn: -90 }),
    text(0, -125.5, 28, 'Road', { turn: -90 }),
    text(67, -30, 26, 'Road', { turn: -90 }),
    text(67, -200, 26, 'Road', { turn: -90 })
  );
  const nx = W - 190;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Segoe UI, Arial, sans-serif">
<rect width="${W}" height="${H}" fill="#ffffff"/>
<image href="${logo}" x="70" y="80" width="330" height="330" preserveAspectRatio="xMinYMid meet"/>
<g fill="${NAVY}"><text x="450" y="235" font-size="132" font-weight="800">Campus map</text>
<text x="454" y="325" font-size="50" font-weight="500">Anil Neerukonda Institute of Technology &amp; Sciences</text>
<path d="M${nx} 110 l62 190 l-62 -40 l-62 40 z"/><text x="${nx}" y="395" font-size="80" font-weight="800" text-anchor="middle">N</text></g>
<clipPath id="page"><rect x="70" y="${TOP}" width="2340" height="2704"/></clipPath>
<g clip-path="url(#page)">${out.join('\n')}</g>
<rect x="70" y="${TOP}" width="2340" height="2704" fill="none" stroke="${NAVY}" stroke-width="6"/>
<g fill="${NAVY}" font-size="46"><text x="70" y="3290" font-weight="700">From the main gate, take the double road to the Admin block.</text>
<text x="70" y="3358" font-weight="500">MECH faces it at the other end of the straight road, with CSE, CHEM, ECE and EEE between.</text>
<text x="70" y="3426" font-weight="500" fill="#54627a">Not to exact scale.</text></g>
</svg>`;
}
