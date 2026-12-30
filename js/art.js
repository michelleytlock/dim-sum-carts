// All illustrations are local. Symbols share one hand-inked palette at every scale.
const ink = '#4e2c25';
const hair = '#382b2a';
const ivory = '#fff9dd';
const skin = '#ffc28c';
const path = (d, fill = 'none', stroke = ink, width = 1.6) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const oval = (cx, cy, rx, ry, fill, stroke = ink, width = 1.6) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const use = (id, x = 0, y = 0, scale = 1) =>
  `<use href="#art-${id}" transform="translate(${x} ${y}) scale(${scale})"/>`;
const symbol = (id, body) => `<g id="art-${id}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
const svg = (viewBox, body) => `<svg aria-hidden="true" viewBox="${viewBox}">${body}</svg>`;
export const icon = id => svg('0 0 48 48', use(id));
export const portrait = id => svg('0 0 56 55', use(id));

function person(style, shirt, glasses = false) {
  const elder = style === 'wong' || style === 'lam';
  const lady = ['mum', 'auntie', 'bun', 'lam'].includes(style);
  const apron = ['server', 'auntie'].includes(style);
  const color = style === 'wong' ? '#c5c0b6' : style === 'lam' ? '#2a1c22' : style === 'mum' ? '#594240' : hair;
  const complexion = style === 'auntie' ? '#f5aa76' : style === 'lam' ? '#f0b48a' : skin;
  const fringe = style === 'wong' ? 'M10 28Q8 12 20 11L16 16 21 15Q13 20 14 29M45 27Q49 15 36 11L40 17 36 16Q42 20 41 28' :
    style === 'lam' ? 'M11 30Q6 18 14 12Q18 6 28 8Q40 5 46 16Q52 24 45 32L40 22Q34 18 28 20Q20 18 16 26Z' :
    lady ? 'M10 29Q3 23 10 16Q8 9 17 8Q22 1 32 7Q42 3 45 15Q52 21 45 30L40 24Q36 22 34 16Q25 23 15 22L13 30Z' :
      'M10 28Q4 15 13 12Q12 5 24 7Q35 1 41 10Q51 12 45 28L41 26L38 17Q32 21 23 21L27 17Q22 21 15 22L14 28Z';
  return [
    path('M12 62L13 49Q14 37 28 37Q42 37 43 49L44 62Z', shirt, ink, 2),
    path('M21 39L27 47 35 40', ivory),
    apron ? path('M17 42L21 40 24 50H33L35 40 39 43 36 50 38 62H19L20 50Z', ivory) : '',
    path('M21 60V68H15Q11 68 14 64L17 62M34 60V68H41Q45 68 41 64L38 62', '#3d3230'),
    lady ? oval(style === 'lam' ? 38 : 32, style === 'lam' ? 8 : 9, style === 'lam' ? 8 : 10, 8, color) : '',
    style === 'lam' ? oval(42, 12, 3.2, 3.2, '#d23b3b', '#7a1d1d', 1) : '',
    oval(11, 30, 4.5, 5, complexion), oval(45, 30, 4.5, 5, complexion),
    path('M11 24C11 5 45 4 45 24L44 32C41 46 15 46 12 32Z', complexion, ink, 2),
    path(fringe, color, ink, 2),
    !elder ? path('M15 14Q19 10 23 11M26 10L29 10', 'none', '#846054', 2) : '',
    oval(16.5, 33, 3.4, 2.1, '#f08362', 'none'), oval(39.5, 33, 3.4, 2.1, '#f08362', 'none'),
    ...[21, 35].map(x => oval(x, 28, 1.6, 2.3, '#35221e', 'none')),
    glasses ? oval(20.5, 28, 6, 5.4, 'none') + oval(35.5, 28, 6, 5.4, 'none') + path('M27 28H29M14 27L11 26M42 27L45 26') : '',
    style === 'wong' ? path('M24 34Q28 30 32 34M18 21L22 20M34 20L38 21', 'none', '#7e5f50', 2.1) : '',
    path('M25 35Q28 38 31 35'),
    lady ? oval(45, 33, 1.8, 2, '#ffdd71', '#924623', 1) : '',
    path('M14 46Q6 55 15 57L23 53 21 49 15 51M42 46Q50 55 41 57L34 53 35 49 41 51', complexion),
    style === 'wong' ? path('M7 43L27 47 49 41 46 59 28 63 11 59Z', '#fbf2d7') +
      path('M27 47L28 62M12 48L23 50M13 52L23 54M14 55L23 57M32 49L44 46M32 53L43 50M32 56L42 54', 'none', '#897d65') : '',
    style === 'lam' ? path('M16 44Q28 50 40 44L38 52Q28 56 18 52Z', '#f4d27a', '#8a5a20', 1.4) : '',
  ].join('');
}

function baskets() {
  const basket = path('M3 25V37Q22 50 45 37V25', '#cc7937', ink, 2) +
    path('M4 32Q24 46 44 32M8 35V39M35 37V41', 'none', '#f6b655', 2) +
    oval(24, 25, 21, 12, '#ffc867', ink, 2) + oval(24, 25, 17, 8, '#b16b38', '#874527');
  const harGow = path('M7 26Q5 19 11 16Q11 10 17 11Q22 5 27 10Q33 8 35 14Q41 14 41 25Q24 36 7 26Z', '#fff3e6', ink, 2) +
    path('M13 25Q20 15 29 19T36 25Q24 29 13 25', '#ffa07f', 'none') +
    path('M12 16Q16 15 17 21M18 12Q22 13 23 19M26 11L28 18M34 15L33 20', 'none', '#bf8269', 1.7);
  const siuMai = path('M10 15L13 29Q23 35 36 29L39 15Z', '#ffcd42', ink, 2) +
    path('M10 16Q6 10 15 9Q17 4 24 7Q32 3 34 10Q44 11 37 17Q32 23 25 19Q16 24 10 16Z', '#ffcf52', ink, 2) +
    oval(24, 13, 10, 5, '#e78c50', '#b4632a') + oval(24, 11, 5, 3.8, '#fa4f20', '#be3819') +
    path('M16 21L18 27M24 22V30M33 21L31 28', 'none', '#d88427', 2);
  const bao = path('M7 25Q3 18 12 12Q16 5 24 8Q33 5 37 14Q44 20 40 26Q25 36 7 25Z', '#fffdf1', ink, 2) +
    path('M12 12L21 16 25 10 29 16 37 14 29 21 28 27 21 21 15 24 18 18Z', '#ad4224', '#eed2ad', 2) +
    path('M21 19L25 17', 'none', '#ff9355', 2.5);
  const plate = oval(24, 34, 20, 8, '#fff8ea', ink, 2) + oval(24, 32, 14, 5, '#f3e2c4', '#c9a06a');
  const spring = plate + path('M10 22h26v8H10Z', '#e09a2d', ink, 2) + oval(36, 26, 3.2, 4.4, '#f7dd9a') +
    path('M14 24h16M15 28h14', 'none', '#b9701a', 1.6);
  const turnip = plate + path('M8 22l10-6 18 5-8 7Z', '#d68a2e', ink, 1.8) +
    path('M8 22v8l18 5v-8Z', '#f6ecd2', ink, 1.6) + oval(16, 28, 1.4, 1.4, '#b23b28', 'none');
  const noodle = oval(24, 34, 18, 7, '#fff8ea', ink, 2) +
    path('M10 24q14 16 28 0', '#f4efe2', ink, 2) + path('M14 22q10 8 20 0', 'none', '#d8c48a', 2) +
    oval(24, 20, 7, 4, '#c45a2a', '#8a3218');
  const tart = plate + oval(24, 24, 12, 10, '#f0c14a', ink, 2) + oval(24, 23, 8, 6, '#ffe08a', '#d4a03a') +
    path('M18 22q6 4 12 0', 'none', '#c9842a', 1.6);
  const pudding = plate + path('M14 18h20v12q-10 6-20 0Z', '#f6d56a', ink, 2) +
    oval(24, 18, 10, 4, '#ffe9a0', '#d4a03a') + oval(28, 16, 3, 2, '#f08a3a', 'none');
  const box = path('M10 18h28v18H10Z', '#f3e2b8', ink, 2) + path('M10 18l6-8h16l6 8', '#e7c98a', ink, 1.8) +
    path('M24 10v26', 'none', '#b42318', 2);
  return [harGow, siuMai, bao].map((d, i) => symbol(`food${i}`, basket + d)).join('') +
    symbol('food3', spring) + symbol('food4', turnip) + symbol('food5', tart) + symbol('food6', pudding) +
    symbol('noodle', noodle) + symbol('box', box);
}

function pottery() {
  const pot = path('M12 18Q-1 11 5 26L16 34M33 24L43 14 47 15 36 36', ivory, ink, 2.5) +
    oval(24, 29, 15, 13, ivory, ink, 2.2) +
    path('M11 33Q24 39 37 33M12 24Q24 28 36 24', 'none', '#457788', 2) +
    path('M24 26L28 30 24 34 20 30Z', '#457788', 'none');
  const lid = oval(24, 17, 11, 4.5, ivory) + oval(24, 12, 3, 3, '#477986');
  return symbol('pot', pot + lid) + symbol('openPot', pot + `<g transform="rotate(32 35 17)">${lid}</g>`) +
    symbol('cup', oval(24, 35, 19, 6, ivory) + path('M9 18Q9 40 30 35Q38 31 39 18Z', ivory, ink, 2) +
      oval(24, 18, 15, 6, '#bd6028', ink, 2) + path('M12 26Q24 32 36 26', 'none', '#357389', 2));
}

const cart = path('M3 11H64L71 5H76M12 29V40H58V29', 'none', ink, 4) +
  oval(14, 42, 5, 5, '#54453b') + oval(56, 42, 5, 5, '#54453b') +
  path('M4 11H65L61 34H8Z', '#94b4a4', ink, 2.5) +
  path('M7 15H61M12 30H58', 'none', '#f4f1cc', 3) +
  path('M16 16H52V30H16Z', '#a63422') +
  '<text x="34" y="27" text-anchor="middle" font-size="11" font-weight="bold" fill="#ffdd8a">點心</text>' +
  use('food0', 1, -12, .51) + use('food2', 39, -13, .52) + use('food1', 18, -17, .6);
const friedCart = path('M3 11H64L71 5H76M12 29V40H58V29', 'none', ink, 4) +
  oval(14, 42, 5, 5, '#54453b') + oval(56, 42, 5, 5, '#54453b') +
  path('M4 11H65L61 34H8Z', '#d7b48a', ink, 2.5) +
  path('M7 15H61M12 30H58', 'none', '#f4f1cc', 3) +
  path('M16 16H52V30H16Z', '#8a3a22') +
  '<text x="34" y="27" text-anchor="middle" font-size="11" font-weight="bold" fill="#ffdd8a">煎炸</text>' +
  use('food3', 4, -10, .52) + use('food4', 34, -10, .52);
const sweetCart = path('M3 11H64L71 5H76M12 29V40H58V29', 'none', ink, 4) +
  oval(14, 42, 5, 5, '#54453b') + oval(56, 42, 5, 5, '#54453b') +
  path('M4 11H65L61 34H8Z', '#e7b7c4', ink, 2.5) +
  path('M7 15H61M12 30H58', 'none', '#f4f1cc', 3) +
  path('M16 16H52V30H16Z', '#a12658') +
  '<text x="34" y="27" text-anchor="middle" font-size="11" font-weight="bold" fill="#ffdd8a">甜品</text>' +
  use('food5', 4, -10, .52) + use('food6', 34, -10, .52);

export function definitions() {
  const guests = ['#daa557', '#dc7253', '#7d99ac', '#71844a', '#b7857b', '#467975'];
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    ${pottery()}${baskets()}${symbol('trolley', cart)}${symbol('friedTrolley', friedCart)}${symbol('sweetTrolley', sweetCart)}
    ${symbol('auntie', person('auntie', '#cf4831', true))}
    ${symbol('helper', person('auntie', '#3d6f8c', true))}
    ${symbol('sweetie', person('bun', '#c45a78'))}
    ${symbol('server', person('server', '#208878'))}
    ${symbol('mum', person('mum', '#a73830', true))}
    ${symbol('wong', person('wong', '#82967b', true))}
    ${symbol('lam', person('lam', '#c43d6e'))}
    ${guests.map((c, i) => symbol(`guest${i}`, person(i % 2 ? 'bun' : 'short', c, i === 2))).join('')}
    ${symbol('sun', oval(24, 24, 10, 10, '#ffce5a', '#ffdf86', 2) +
      Array.from({length:8}, (_, i) => `<g transform="rotate(${i*45} 24 24)">${path('M24 4V8','none','#ffdb80',3.5)}</g>`).join(''))}
    ${symbol('coin', oval(24, 24, 19, 19, '#f4a535', '#ffd580', 3) + oval(24, 24, 14, 14, '#ffdb70', '#c78232', 2) +
      path('M19 19H29V29H19Z', '#aa5728', '#ecad43'))}
    ${symbol('people', oval(16, 14, 7, 7, ivory, 'none') + oval(33, 17, 6, 6, ivory, 'none') +
      path('M2 39Q2 23 16 23Q29 23 29 39ZM31 39Q31 30 27 27Q44 21 45 39Z', ivory, 'none'))}
  </defs></svg>`;
}

export function staff(role) {
  const body = role === 'fried' ? use('helper', 14, -1, 1.03) + use('friedTrolley', 7, 55, .86) :
    role === 'sweet' ? use('sweetie', 14, -1, 1.03) + use('sweetTrolley', 7, 55, .86) :
    role === 'steam' ? use('auntie', 14, -1, 1.03) + use('trolley', 7, 55, .86) :
      use('server', 7, -1, 1.28) + use('pot', 36, 46, .74);
  return svg('0 0 88 96',
    oval(44, 89, 34, 6, '#74371944', 'none') +
    `<g class="step">${body}</g>`);
}

function chair(x, y, personId, front) {
  const stool = path('M-13 0L-10 17H-5L-3 9H5L7 17H12L14 0', '#865332') +
    oval(0, 0, 15, 9, '#b05d35') + oval(0, -2, 13, 7, '#d38449') +
    path('M-8-3Q0-7 7-4', 'none', '#f3b86c', 1.5);
  return `<g transform="translate(${x} ${y})">${stool}${personId ? use(personId, -23, front ? -31 : -43, .82) : ''}</g>`;
}

const cloth = oval(90, 101, 69, 31, '#72321d44', 'none') +
  path('M62 89H118L111 120Q90 133 69 120Z', '#743f29', ink, 2) +
  path('M24 72L20 94Q21 101 32 101Q36 111 50 110Q60 121 73 116Q89 125 104 117Q122 119 130 111Q145 110 149 102Q160 102 160 93L156 72Z', '#e7b983', ink, 2.3) +
  path('M25 89Q90 128 155 89', 'none', '#ffedbd', 6) +
  path('M36 85L32 100M53 96L50 108M76 102L73 115M104 102L105 115M127 97L130 109M144 87L148 100', 'none', '#bf895d', 2) +
  oval(90, 70, 67, 35, '#fff3d2', ink, 2.4) + oval(90, 69, 61, 31, '#fff7df', '#dc9c59', 1.2) +
  oval(90, 69, 33, 17, '#f5dbac', '#b47b4c') + oval(90, 67, 32, 16, '#ffecbe', '#fff6d9');

export function tableArt(seats, t) {
  const people = t.parties.flatMap(p => Array.from({ length:p.size }, (_, i) =>
    p.regular || `guest${(p.id + i) % 6}`));
  const places = [[60,42], [122,42], [22,79], [158,79], [59,119], [121,119]].slice(0,seats);
  if (seats === 2) places[1] = [139,98];
  const chairs = places.map(([x,y],i) => chair(x, y, people[i], y > 50));
  const dry = t.parties.some(p => p.dry);
  const cups = use('cup', 40, 55, .42) + use('cup', 117, 67, .42);
  const plates = t.dirty ? oval(71, 78, 16, 8, '#e5e1cb') + oval(71, 75, 16, 8, '#fff8da') +
    path('M63 75L70 73 77 76M83 89L109 70M87 90L112 72', 'none', '#995531', 2.5) : '';
  const pot = t.parties.some(p => p.served) ? use(dry ? 'openPot' : 'pot', 87, 44, .72) : '';
  const food = t.baskets.map((n,i) => use(`food${n}`, 48 + i * 16, 46 + (i % 2) * 12, .58)).join('') +
    (t.noodles ? use('noodle', 68, 52, .7) : '');
  const waitingNoodle = t.parties.some(p => p.noodle && !p.noodleDone) ?
    `<g transform="translate(118 18)">${use('noodle', 0, 0, .55)}</g>` : '';
  const takeaway = t.parties.some(p => p.box && !p.packed && p.meal <= 0) ? use('box', 118, 48, .7) : '';
  const empty = t.emptyChair ? chair(60, 42, '', false) : '';
  const tap = t.parties.some(p => p.thanks) ? `<g class="thanks">
    ${path('M52 44Q51 37 56 39L59 42 60 52Q59 56 56 53V48L55 54Q51 57 51 51Z', skin)}
    ${path('M47 52L43 55M63 52L67 55', 'none', '#b35b21', 2)}</g>` : '';
  const paper = t.parties.some(p => p.regular === 'wong') || t.emptyChair ? `<g transform="rotate(-13 47 45)">
    ${path('M33 38L49 40 63 37V50L49 53 33 50Z','#fff9df')}
    ${path('M49 40V52M36 41L46 43M36 45L46 47M52 43L60 41M52 47L60 45','none','#8b7866')}</g>` : '';
  const chopsticks = path('M94 91L117 85M98 94L121 87M51 51L67 45M55 52L70 47', 'none', '#9b492e', 2);
  return svg('0 -6 180 150', `<g stroke-linejoin="round" stroke-linecap="round">${empty}${chairs.slice(0,2).join('')}
    ${cloth}${paper}${cups}${chopsticks}${food}${waitingNoodle}${takeaway}${pot}${plates}${tap}${chairs.slice(2).join('')}</g>`);
}
