// Draws the placeholder "Lém" piglet mascot as small SVG files in src/mascot/.
// These stand in until the ChatGPT-generated artwork (asset backlog A02–A09) arrives.
// Run: node scripts/build-mascot.mjs
import fs from 'node:fs';

const C = {
  ink: '#2B2340', body: '#F27BA0', shade: '#D93D78', snout: '#F9A8C4', nostril: '#8F244D',
  blush: '#E8487F', moon: '#FFC23D', night: '#3D3A8C', star: '#FFFFFF', sky: '#2E9BE8',
  book: '#FFF9F4', mint: '#12A37F',
};
const S = `stroke="${C.ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

const tail = `<path d="M146 140 q18 -2 18 -18 q0 -14 -13 -14 q-11 0 -10 10" fill="none" stroke="${C.shade}" stroke-width="6" stroke-linecap="round"/><circle cx="148" cy="152" r="3.5" fill="${C.shade}"/>`;
const body = `<ellipse cx="100" cy="134" rx="50" ry="42" fill="${C.body}" ${S}/>`;
const feet = `<ellipse cx="80" cy="174" rx="13" ry="8" fill="${C.shade}" ${S}/><ellipse cx="120" cy="174" rx="13" ry="8" fill="${C.shade}" ${S}/>`;
const ears = `<path d="M62 58 L50 20 L88 42 Z" fill="${C.body}" ${S}/><path d="M63 50 L57 30 L78 43 Z" fill="${C.shade}"/>`
  + `<path d="M114 42 L152 30 L144 64 Z" fill="${C.body}" ${S}/><path d="M152 30 L134 50 L147 52 Z" fill="${C.shade}" ${S}/>`;
const head = `<ellipse cx="100" cy="84" rx="50" ry="44" fill="${C.body}" ${S}/>`;
const snout = `<ellipse cx="100" cy="100" rx="20" ry="13" fill="${C.snout}" ${S}/><ellipse cx="93" cy="100" rx="3.5" ry="5.5" fill="${C.nostril}"/><ellipse cx="107" cy="100" rx="3.5" ry="5.5" fill="${C.nostril}"/>`;
// Crescent birthmark on the character's left cheek (viewer's right), blush on the other cheek.
const cheeks = `<path d="M136 90 a10 10 0 1 0 11 15 a7.5 7.5 0 1 1 -11 -15 z" fill="${C.moon}" stroke="${C.ink}" stroke-width="2"/><ellipse cx="66" cy="104" rx="8" ry="4.5" fill="${C.blush}" opacity=".45"/>`;
const scarf = `<path d="M60 118 q40 20 80 0 l3 13 q-43 22 -86 0 z" fill="${C.night}" ${S}/><path d="M122 132 l14 28 l-16 -3 z" fill="${C.night}" ${S}/><circle cx="82" cy="130" r="2.2" fill="${C.star}"/><circle cx="100" cy="134" r="2.2" fill="${C.star}"/><circle cx="118" cy="130" r="2.2" fill="${C.star}"/>`;

const eye = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="8" fill="${C.ink}"/><circle cx="${x + 2}" cy="${y - 3}" r="2.2" fill="#fff"/>`;
const happyEye = (x, y) => `<path d="M${x - 7} ${y + 2} q7 -10 14 0" fill="none" ${S}/>`;
const closedEye = (x, y) => `<path d="M${x - 7} ${y} q7 6 14 0" fill="none" ${S}/>`;
const brows = {
  sly: `<path d="M74 62 q8 -4 15 0" fill="none" ${S}/><path d="M111 56 q8 -6 16 -1" fill="none" ${S}/>`,
  up: `<path d="M74 60 q8 -6 15 -1" fill="none" ${S}/><path d="M111 59 q8 -6 15 1" fill="none" ${S}/>`,
};
const mouths = {
  smirk: `<path d="M90 117 q12 7 24 -4" fill="none" ${S}/>`,
  open: `<path d="M88 114 q12 14 24 0 z" fill="${C.nostril}" ${S}/>`,
  flat: `<path d="M92 117 q8 3 16 0" fill="none" ${S}/>`,
};
const arm = (x, y, rot) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="16" transform="rotate(${rot} ${x} ${y})" fill="${C.body}" ${S}/>`;
const sparkle = (x, y, r = 7) => `<path d="M${x} ${y - r} L${x + r * .3} ${y - r * .3} L${x + r} ${y} L${x + r * .3} ${y + r * .3} L${x} ${y + r} L${x - r * .3} ${y + r * .3} L${x - r} ${y} L${x - r * .3} ${y - r * .3} Z" fill="${C.moon}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>`;

const face = ({ eyes = 'open', brow = 'sly', mouth = 'smirk' } = {}) => {
  const e = eyes === 'open' ? eye(82, 78) + eye(118, 78)
    : eyes === 'wink' ? eye(82, 78) + happyEye(118, 78)
    : eyes === 'happy' ? happyEye(82, 78) + happyEye(118, 78)
    : eyes === 'down' ? `<ellipse cx="82" cy="82" rx="6" ry="5" fill="${C.ink}"/><ellipse cx="118" cy="82" rx="6" ry="5" fill="${C.ink}"/>`
    : closedEye(82, 80) + closedEye(118, 80);
  return brows[brow] + e + snout + cheeks + mouths[mouth];
};

const pig = ({ armsBack = '', armsFront = '', extraBack = '', extraFront = '', faceOpts, hat = '' }) =>
  extraBack + tail + feet + body + armsBack + scarf + ears + head + face(faceOpts) + hat + armsFront + extraFront;

const poses = {
  welcome: pig({
    armsBack: arm(56, 140, 20),
    armsFront: arm(154, 98, -35),
    faceOpts: { eyes: 'wink', mouth: 'smirk' },
  }),
  correct: pig({
    armsFront: arm(46, 104, 35) + arm(154, 104, -35),
    faceOpts: { eyes: 'happy', brow: 'up', mouth: 'open' },
    extraFront: sparkle(28, 60) + sparkle(172, 52, 9) + sparkle(160, 150, 6),
  }),
  'try-again': pig({
    armsFront: arm(44, 138, 70) + arm(156, 138, -70),
    faceOpts: { eyes: 'open', brow: 'sly', mouth: 'smirk' },
  }),
  study: pig({
    faceOpts: { eyes: 'down', brow: 'up', mouth: 'flat' },
    extraFront: `<path d="M60 136 L100 128 L140 136 L140 168 L100 160 L60 168 Z" fill="${C.book}" ${S}/><path d="M100 128 L100 160" ${S}/><path d="M70 142 L92 138 M70 150 L92 146 M108 138 L130 142 M108 146 L130 150" stroke="${C.night}" stroke-width="2.5" stroke-linecap="round"/>`
      + arm(58, 150, 10) + arm(142, 150, -10),
  }),
  rest: pig({
    extraBack: `<path d="M34 148 a70 70 0 0 0 132 4 a62 62 0 0 1 -132 -4 z" fill="${C.moon}" ${S}/>`,
    armsFront: arm(70, 150, 60) + arm(130, 150, -60),
    faceOpts: { eyes: 'closed', brow: 'up', mouth: 'flat' },
    extraFront: `<circle cx="160" cy="44" r="7" fill="#fff" ${S}/><circle cx="174" cy="26" r="5" fill="#fff" ${S}/><circle cx="184" cy="12" r="3.5" fill="#fff" ${S}/>`,
  }),
  listening: pig({
    armsBack: arm(56, 140, 20) + arm(144, 140, -20),
    faceOpts: { eyes: 'happy', brow: 'sly', mouth: 'smirk' },
    hat: `<path d="M52 82 q0 -64 48 -64 q48 0 48 64" fill="none" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/><path d="M52 82 q0 -64 48 -64 q48 0 48 64" fill="none" stroke="${C.sky}" stroke-width="5" stroke-linecap="round"/><rect x="40" y="72" width="18" height="30" rx="8" fill="${C.sky}" ${S}/><rect x="142" y="72" width="18" height="30" rx="8" fill="${C.sky}" ${S}/>`,
  }),
};

fs.mkdirSync('src/mascot', { recursive: true });
for (const [name, inner] of Object.entries(poses)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="Heo Lém">${inner}</svg>\n`;
  fs.writeFileSync(`src/mascot/lem-${name}.svg`, svg);
}
console.log('Wrote ' + Object.keys(poses).length + ' Lém placeholder poses to src/mascot/.');
