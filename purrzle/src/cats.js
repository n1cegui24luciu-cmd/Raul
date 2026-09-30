// Procedural SVG cats. Each skin is a palette + optional pattern/accessory,
// so new collectibles cost zero art assets.

export const SKINS = [
  { id: 'tabby', price: 0, body: '#F4A259', stripe: '#D9772B', eye: '#6BBF59' },
  { id: 'grey', price: 150, body: '#9AA5B1', stripe: '#6E7A87', eye: '#F2C14E' },
  { id: 'snow', price: 200, body: '#FFFFFF', stripe: null, eye: '#5DADE2', blush: true },
  { id: 'midnight', price: 250, body: '#3A3A48', stripe: null, eye: '#F7DC6F' },
  { id: 'tuxedo', price: 300, body: '#2F2F3A', stripe: null, eye: '#82E0AA', muzzle: '#FFFFFF' },
  { id: 'siamese', price: 400, body: '#F3E5CF', stripe: null, eye: '#4FA3E0', mask: '#6B4F3F' },
  { id: 'calico', price: 450, body: '#FFF7EC', stripe: null, eye: '#E59866', patches: ['#E67E22', '#2C2C2C'] },
  { id: 'bow', price: 500, body: '#F7C6D9', stripe: '#E89BB9', eye: '#A569BD', acc: 'bow' },
  { id: 'cool', price: 650, body: '#F4A259', stripe: '#D9772B', eye: '#6BBF59', acc: 'shades' },
  { id: 'party', price: 750, body: '#BFA2DB', stripe: '#9B7BC0', eye: '#58D68D', acc: 'party' },
  { id: 'flower', price: 900, body: '#FFE3A3', stripe: '#F2C14E', eye: '#48C9B0', acc: 'flower' },
  { id: 'ninja', price: 1100, body: '#2C3E50', stripe: null, eye: '#E74C3C', acc: 'band' },
  { id: 'space', price: 1400, body: '#5B6CFF', stripe: '#3A48C8', eye: '#FFFFFF', acc: 'stars' },
  { id: 'king', price: 2000, body: '#F9E79F', stripe: '#E5C33C', eye: '#2E86C1', acc: 'crown' },
];

export const skinById = (id) => SKINS.find((s) => s.id === id) || SKINS[0];

export function catSVG(skin, extraClass = '') {
  const s = typeof skin === 'string' ? skinById(skin) : skin;
  const outline = '#3B2A20';
  const stripes = s.stripe
    ? `<path d="M50 30 v10 M40 32 l2 9 M60 32 l-2 9" stroke="${s.stripe}" stroke-width="4" stroke-linecap="round"/>
       <path d="M16 56 h9 M16 64 h8 M84 56 h-9 M84 64 h-8" stroke="${s.stripe}" stroke-width="3.5" stroke-linecap="round"/>`
    : '';
  const patches = s.patches
    ? `<path d="M22 44 Q30 30 44 36 Q40 50 26 52 Z" fill="${s.patches[0]}"/><path d="M62 34 Q78 34 80 50 Q68 50 60 42 Z" fill="${s.patches[1]}"/>`
    : '';
  const mask = s.mask ? `<ellipse cx="50" cy="62" rx="20" ry="15" fill="${s.mask}" opacity=".85"/>` : '';
  const muzzle = s.muzzle ? `<path d="M30 88 Q30 60 50 58 Q70 60 70 88 Z" fill="${s.muzzle}"/>` : '';
  const blush = s.blush ? `<ellipse cx="28" cy="68" rx="6" ry="3.5" fill="#F8A5C2" opacity=".7"/><ellipse cx="72" cy="68" rx="6" ry="3.5" fill="#F8A5C2" opacity=".7"/>` : '';
  const acc = {
    bow: `<g transform="translate(70 22) rotate(18)"><path d="M0 0 L-14 -9 L-14 9 Z M0 0 L14 -9 L14 9 Z" fill="#FF5C8A" stroke="${outline}" stroke-width="2" stroke-linejoin="round"/><circle r="4" fill="#FF8FB1" stroke="${outline}" stroke-width="2"/></g>`,
    shades: `<g stroke="${outline}" stroke-width="2"><rect x="24" y="47" width="22" height="13" rx="5" fill="#1B1B24"/><rect x="54" y="47" width="22" height="13" rx="5" fill="#1B1B24"/><path d="M46 52 h8" /></g><path d="M28 50 l6 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
    party: `<g transform="translate(62 4) rotate(20)"><path d="M0 26 L10 -6 L20 26 Z" fill="#FFD166" stroke="${outline}" stroke-width="2" stroke-linejoin="round"/><path d="M4 16 L16 16 M7 6 L14 6" stroke="#EF476F" stroke-width="3"/><circle cx="10" cy="-7" r="4" fill="#EF476F" stroke="${outline}" stroke-width="2"/></g>`,
    flower: `<g transform="translate(26 26)">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="5" ry="8" transform="rotate(${a}) translate(0 -7)" fill="#FF8FB1" stroke="${outline}" stroke-width="1.5"/>`).join('')}<circle r="4.5" fill="#FFD166" stroke="${outline}" stroke-width="1.5"/></g>`,
    band: `<path d="M13 40 Q50 30 87 40 L87 48 Q50 38 13 48 Z" fill="#E74C3C" stroke="${outline}" stroke-width="2"/><path d="M87 44 l10 -6 M87 44 l9 6" stroke="#E74C3C" stroke-width="4" stroke-linecap="round"/>`,
    stars: `<g fill="#FFE66D" stroke="${outline}" stroke-width="1.2"><path d="M22 30 l2 5 5 0 -4 3 2 5 -5 -3 -5 3 2 -5 -4 -3 5 0z"/><path d="M78 76 l1.5 3.5 3.5 0 -3 2 1.5 3.5 -3.5 -2 -3.5 2 1.5 -3.5 -3 -2 3.5 0z"/></g>`,
    crown: `<path d="M32 26 L36 8 L44 18 L50 4 L56 18 L64 8 L68 26 Z" fill="#FFD23F" stroke="${outline}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="50" cy="19" r="3" fill="#EF476F"/>`,
  }[s.acc] || '';
  const eyes = s.acc === 'shades' ? '' : `
    <ellipse cx="36" cy="54" rx="6.5" ry="7.5" fill="${s.eye}" stroke="${outline}" stroke-width="2"/>
    <ellipse cx="64" cy="54" rx="6.5" ry="7.5" fill="${s.eye}" stroke="${outline}" stroke-width="2"/>
    <ellipse class="pupil" cx="36" cy="55" rx="2.4" ry="5" fill="#1B1B24"/>
    <ellipse class="pupil" cx="64" cy="55" rx="2.4" ry="5" fill="#1B1B24"/>
    <circle cx="38.5" cy="51" r="1.8" fill="#fff"/><circle cx="66.5" cy="51" r="1.8" fill="#fff"/>`;
  return `<svg class="cat ${extraClass}" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M14 50 L20 10 L44 30 Z" fill="${s.body}" stroke="${outline}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M86 50 L80 10 L56 30 Z" fill="${s.body}" stroke="${outline}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M22 36 L24 20 L35 30 Z M78 36 L76 20 L65 30 Z" fill="#F8A5C2"/>
    <ellipse cx="50" cy="60" rx="38" ry="31" fill="${s.body}" stroke="${outline}" stroke-width="3"/>
    <clipPath id="h"><ellipse cx="50" cy="60" rx="36.5" ry="29.5"/></clipPath>
    <g clip-path="url(#h)">${patches}${muzzle}${mask}</g>
    ${stripes}${blush}${eyes}
    <path d="M46 65 h8 l-4 4 z" fill="#F17C9A" stroke="${outline}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M50 69 q-3 5 -8 3 M50 69 q3 5 8 3" fill="none" stroke="${outline}" stroke-width="2" stroke-linecap="round"/>
    <path d="M30 66 l-14 -2 M30 70 l-14 3 M70 66 l14 -2 M70 70 l14 3" stroke="${outline}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
    ${acc}
  </svg>`;
}
